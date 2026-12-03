"""Learning Roadmap Agent — turns the interview feedback into a week-by-week study plan.

Runs after the Feedback Agent so it can target the identified weaknesses. Produces a
structured, actionable roadmap the frontend renders as a timeline.
"""
import json

from app.ai.agents.base import BaseAgent
from app.ai.state import InterviewState

SYSTEM = (
    "You are a technical mentor who builds focused, realistic study plans for candidates "
    "preparing for interviews. Always respond with valid JSON only."
)

PROMPT = """Create a 4-week personalized learning roadmap for a candidate targeting the role
"{role}". Prioritize the weaknesses and recommendations from their interview feedback.

Return JSON with this exact shape:
{{
  "weeks": [
    {{"week": 1, "focus": "<theme>", "topics": ["..."], "resources": ["..."]}},
    {{"week": 2, "focus": "...", "topics": ["..."], "resources": ["..."]}},
    {{"week": 3, "focus": "...", "topics": ["..."], "resources": ["..."]}},
    {{"week": 4, "focus": "...", "topics": ["..."], "resources": ["..."]}}
  ]
}}

FEEDBACK CONTEXT (JSON):
{feedback}
"""


class RoadmapAgent(BaseAgent):
    name = "roadmap_agent"

    async def run(self, state: InterviewState) -> InterviewState:
        feedback = state.get("feedback", {})
        context = {
            "weaknesses": feedback.get("weaknesses", []),
            "recommendations": feedback.get("recommendations", []),
        }
        result = await self.llm.generate_json(
            PROMPT.format(
                role=state.get("role", "the role"),
                feedback=json.dumps(context, ensure_ascii=False)[:6000],
            ),
            system=SYSTEM,
        )
        return {"roadmap": result}  # type: ignore[return-value]
