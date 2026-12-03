"""BaseAgent — the single contract every agent implements.

An agent is a pure, stateless unit: it receives the shared InterviewState, does its work
(usually one LLM call), and returns a *partial* state update that LangGraph merges in. It
never touches the database or FastAPI — that isolation is what makes agents unit-testable
and swappable, and what lets the orchestrator treat them uniformly.
"""
from abc import ABC, abstractmethod

from app.ai.llm import LLMProvider, get_llm
from app.ai.state import InterviewState
from app.core.logging import get_logger


class BaseAgent(ABC):
    #: Human-readable name, also used as the LangGraph node id.
    name: str = "agent"

    def __init__(self, llm: LLMProvider | None = None) -> None:
        self.llm = llm or get_llm()
        self.log = get_logger(f"agent.{self.name}")

    @abstractmethod
    async def run(self, state: InterviewState) -> InterviewState:
        """Do the agent's work and return a partial state update."""

    async def __call__(self, state: InterviewState) -> InterviewState:
        """Node entrypoint used by LangGraph. Wraps run() so one failing agent records
        an error into state instead of crashing the whole graph."""
        self.log.info("running")
        try:
            return await self.run(state)
        except Exception as exc:  # noqa: BLE001
            self.log.exception("agent failed")
            errors = list(state.get("errors", []))
            errors.append(f"{self.name}: {exc}")
            return {"errors": errors}  # type: ignore[return-value]
