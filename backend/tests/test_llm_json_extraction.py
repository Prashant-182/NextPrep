"""Unit tests for the defensive JSON extraction that guards every structured LLM call.

This is the highest-value thing to test in isolation: production LLMs regularly wrap JSON
in prose or ```json fences, and this logic is what keeps the whole agent pipeline robust.
"""
import pytest

from app.ai.llm.base import LLMError
from app.ai.llm.gemini import GeminiProvider

extract = GeminiProvider._extract_json


def test_direct_json() -> None:
    assert extract('{"a": 1}') == {"a": 1}


def test_fenced_json() -> None:
    raw = "Here is your result:\n```json\n{\"score\": 87}\n```\nThanks!"
    assert extract(raw) == {"score": 87}


def test_json_with_surrounding_prose() -> None:
    raw = 'Sure! {"ok": true, "items": [1, 2]} — hope that helps.'
    assert extract(raw) == {"ok": True, "items": [1, 2]}


def test_unrecoverable_raises() -> None:
    with pytest.raises(LLMError):
        extract("this is not json at all")
