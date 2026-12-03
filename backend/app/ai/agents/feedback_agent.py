"""Feedback Agent — aggregates the whole interview into scores + a report.

Runs after the candidate has answered every question. It reads the full transcript (with
answers and per-answer evaluations) plus the resume/JD context and produces the final
scored report the dashboard displays.
"""
import json

from app.ai.agents.base import BaseAgent
from app.ai.state import InterviewState

SYSTEM = (
    "You are a fair, experienced interview panel lead. You synthesize an entire interview "
    "into an honest, constructive report with numeric scores. Always respond with valid JSON only."
)

PROMPT = """Given the interview transcript and communication assessment below, produce a
final evaluation as JSON with this exact shape:

{{
  "overall_score": <integer 0-100>,
  "hr_score": <integer 0-100>,
  "technical_score": <integer 0-100>,
  "coding_score": <integer 0-100>,
  "summary": "<2-4 sentence overall summary>",
  "strengths": ["..."],
  "weaknesses": ["..."],
  "recommendations": ["..."]
}}

Scoring guidance:
- Per-round scores come from the answers in that round (hr / technical / coding).
- If a round has no answered questions, score it 0.
- overall_score weighs all rounds plus the communication score provided below.
- Base scores on answer quality, not mere presence. Be honest but constructive.

ROLE: {role}

COMMUNICATION ASSESSMENT (JSON): {communication}

TRANSCRIPT (JSON):
{transcript}
"""


class FeedbackAgent(BaseAgent):
    name = "feedback_agent"

    async def run(self, state: InterviewState) -> InterviewState:
        transcript = state.get("transcript", [])
        result = await self.llm.generate_json(
            PROMPT.format(
                role=state.get("role", "the role"),
                communication=json.dumps(state.get("communication", {}), ensure_ascii=False)[:2000],
                transcript=json.dumps(transcript, ensure_ascii=False)[:12000],
            ),
            system=SYSTEM,
        )

        def _int(key: str) -> int:
            try:
                return int(result.get(key, 0))
            except (TypeError, ValueError):
                return 0

        return {  # type: ignore[return-value]
            "feedback": result,
            "hr_score": _int("hr_score"),
            "technical_score": _int("technical_score"),
            "coding_score": _int("coding_score"),
        }
