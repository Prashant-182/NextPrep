"""The LLM provider interface.

Every agent depends on this abstraction, never on a vendor SDK. The contract is small on
purpose: one method to generate text, one to generate *validated JSON*. All the hard parts
of production LLM usage — timeouts, retries, and enforcing that the model returns parseable
structured output — live behind this seam so no agent has to reimplement them.
"""
from abc import ABC, abstractmethod
from typing import Any


class LLMError(Exception):
    """Raised when the LLM cannot produce a usable response after retries."""


class LLMProvider(ABC):
    @abstractmethod
    async def generate_text(self, prompt: str, *, system: str | None = None) -> str:
        """Return free-form text."""

    @abstractmethod
    async def generate_json(
        self, prompt: str, *, system: str | None = None
    ) -> dict[str, Any]:
        """Return a parsed JSON object.

        Implementations MUST guarantee the return value is a dict — retrying and repairing
        the model output as needed — or raise LLMError. Callers can therefore trust the
        shape and skip defensive json.loads scattered across the codebase.
        """
