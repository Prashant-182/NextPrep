"""Gemini implementation of the LLMProvider interface.

Handles the three things that break naive LLM integrations in production:
  1. Timeouts        — the SDK call is wrapped in asyncio.wait_for.
  2. Transient errors — retried with exponential backoff.
  3. Malformed JSON   — the model is asked for JSON, and the response is defensively
                        extracted (strips ``` fences, finds the outer {...}) before parsing.
"""
import asyncio
import json
import re
from typing import Any

import google.generativeai as genai

from app.ai.llm.base import LLMError, LLMProvider
from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)

_JSON_FENCE = re.compile(r"```(?:json)?\s*(.*?)```", re.DOTALL)


class GeminiProvider(LLMProvider):
    def __init__(self) -> None:
        if not settings.GEMINI_API_KEY:
            logger.warning("GEMINI_API_KEY is empty — LLM calls will fail.")
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self._model_name = settings.GEMINI_MODEL

    def _model(self, *, json_mode: bool, system: str | None) -> genai.GenerativeModel:
        generation_config: dict[str, Any] = {
            "max_output_tokens": settings.LLM_MAX_OUTPUT_TOKENS,
            "temperature": 0.7,
        }
        if json_mode:
            generation_config["response_mime_type"] = "application/json"
            generation_config["temperature"] = 0.3  # more deterministic for structured
        return genai.GenerativeModel(
            self._model_name,
            system_instruction=system,
            generation_config=generation_config,
        )

    async def _call(self, prompt: str, *, json_mode: bool, system: str | None) -> str:
        last_err: Exception | None = None
        for attempt in range(settings.LLM_MAX_RETRIES + 1):
            try:
                model = self._model(json_mode=json_mode, system=system)
                resp = await asyncio.wait_for(
                    model.generate_content_async(prompt),
                    timeout=settings.LLM_TIMEOUT_SECONDS,
                )
                text = (resp.text or "").strip()
                if not text:
                    raise LLMError("Empty response from Gemini")
                return text
            except Exception as exc:  # noqa: BLE001 — deliberately broad, we retry all
                last_err = exc
                wait = 2**attempt
                logger.warning(
                    "Gemini call failed (attempt %d/%d): %s — retrying in %ds",
                    attempt + 1,
                    settings.LLM_MAX_RETRIES + 1,
                    exc,
                    wait,
                )
                if attempt < settings.LLM_MAX_RETRIES:
                    await asyncio.sleep(wait)
        raise LLMError(f"Gemini failed after retries: {last_err}") from last_err

    async def generate_text(self, prompt: str, *, system: str | None = None) -> str:
        return await self._call(prompt, json_mode=False, system=system)

    async def generate_json(
        self, prompt: str, *, system: str | None = None
    ) -> dict[str, Any]:
        raw = await self._call(prompt, json_mode=True, system=system)
        parsed = self._extract_json(raw)
        if not isinstance(parsed, dict):
            raise LLMError(f"Expected JSON object, got {type(parsed).__name__}")
        return parsed

    @staticmethod
    def _extract_json(raw: str) -> Any:
        """Best-effort recovery of a JSON object from a model response."""
        # 1) Direct parse.
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            pass
        # 2) Strip markdown code fences.
        fence = _JSON_FENCE.search(raw)
        if fence:
            try:
                return json.loads(fence.group(1))
            except json.JSONDecodeError:
                pass
        # 3) Grab the outermost {...} span.
        start, end = raw.find("{"), raw.rfind("}")
        if start != -1 and end != -1 and end > start:
            try:
                return json.loads(raw[start : end + 1])
            except json.JSONDecodeError:
                pass
        raise LLMError(f"Could not parse JSON from response: {raw[:200]!r}")
