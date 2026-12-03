"""Communication Agent — evaluates the candidate's communication from their answers.

Runs before the Feedback Agent so its findings feed the final report. Text-based for now
(grammar, clarity, structure, vocabulary); speech metrics like speaking speed and filler
words arrive with the Voice module (Milestone 3) and slot into the same output shape.
"""
import json

from app.ai.agents.base import BaseAgent
from app.ai.state import InterviewState

SYSTEM = (
    "You are a communication coach. You assess written interview answers for clarity, "
    "structure, grammar, and vocabulary. Always respond with valid JSON only."
)

PROMPT = """Assess the candidate's COMMUNICATION based only on the text of their answers below.
Ignore technical correctness — focus on how they communicate.

Return JSON with this exact shape:
{{
  "communication_score": <integer 0-100>,
  "grammar": <integer 0-100>,
  "clarity": <integer 0-100>,
  "vocabulary": <integer 0-100>,
  "notes": ["..."]
}}

ANSWERS (JSON transcript):
{transcript}
"""


class CommunicationAgent(BaseAgent):
    name = "communication_agent"

    async def run(self, state: InterviewState) -> InterviewState:
        # Only consider exchanges that actually have an answer.
        answered = [ex for ex in state.get("transcript", []) if ex.get("answer")]
        if not answered:
            return {"communication_score": 0}  # type: ignore[return-value]

        result = await self.llm.generate_json(
            PROMPT.format(
                transcript=json.dumps(answered, ensure_ascii=False)[:10000]
            ),
            system=SYSTEM,
        )
        try:
            score = int(result.get("communication_score", 0))
        except (TypeError, ValueError):
            score = 0
        return {"communication": result, "communication_score": score}  # type: ignore[return-value]
