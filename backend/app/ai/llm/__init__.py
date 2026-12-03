"""LLM provider factory. Agents call `get_llm()` and never import a concrete provider,
so swapping Gemini for Claude/OpenAI is a one-line change here."""
from functools import lru_cache

from app.ai.llm.base import LLMProvider
from app.ai.llm.gemini import GeminiProvider
from app.core.config import settings


@lru_cache
def get_llm() -> LLMProvider:
    provider = settings.LLM_PROVIDER.lower()
    if provider == "gemini":
        return GeminiProvider()
    raise ValueError(f"Unsupported LLM_PROVIDER: {settings.LLM_PROVIDER!r}")


__all__ = ["LLMProvider", "get_llm"]
