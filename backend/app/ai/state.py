"""The shared state object that flows through the LangGraph orchestrator.

This is the single most important type in the AI engine. Every agent reads from and
writes to this one dict. Because all memory lives here — not inside agents — new agents
(Coding, Communication, Voice) plug in as new graph nodes without changing existing ones.

We use a TypedDict (LangGraph's native state type) rather than a Pydantic model so partial
updates returned by a node are shallow-merged into the running state automatically.
"""
from typing import Any, TypedDict


class QAExchange(TypedDict):
    round: str          # "hr" | "technical" | "coding"
    question: str
    answer: str | None
    score: int | None
    evaluation: dict[str, Any] | None


class InterviewState(TypedDict, total=False):
    # ─── Inputs ────────────────────────────────────────
    interview_id: int
    role: str
    resume_text: str
    job_description_text: str | None

    # ─── Resume Agent output ───────────────────────────
    resume_analysis: dict[str, Any]
    ats_score: int

    # ─── Job Match Agent output ────────────────────────
    job_match: dict[str, Any]

    # ─── Interview rounds ──────────────────────────────
    # Conversation memory: the growing transcript across HR + Technical + Coding rounds.
    transcript: list[QAExchange]
    hr_score: int
    technical_score: int
    coding_score: int

    # ─── Communication Agent output ────────────────────
    communication: dict[str, Any]
    communication_score: int

    # ─── Feedback Agent output ─────────────────────────
    feedback: dict[str, Any]

    # ─── Learning Roadmap Agent output ─────────────────
    roadmap: dict[str, Any]

    # ─── Control / diagnostics ─────────────────────────
    errors: list[str]


def new_state(
    interview_id: int,
    role: str,
    resume_text: str,
    job_description_text: str | None = None,
) -> InterviewState:
    return InterviewState(
        interview_id=interview_id,
        role=role,
        resume_text=resume_text,
        job_description_text=job_description_text,
        transcript=[],
        errors=[],
    )
