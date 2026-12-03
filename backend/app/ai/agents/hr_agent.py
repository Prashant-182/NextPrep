"""HR Interview Agent — generates behavioral/HR questions tailored to the candidate.

In the MVP the interview pipeline generates the questions; answers are collected from the
user via the API and evaluated later by the Feedback Agent. Questions are appended to the
shared transcript (with answer=None) so every round writes to one place.
"""
from app.ai.agents.base import BaseAgent
from app.ai.state import InterviewState, QAExchange

SYSTEM = (
    "You are a senior HR interviewer at a top tech company. You ask thoughtful behavioral "
    "and situational questions that reveal communication, teamwork, ownership, and "
    "motivation. Always respond with valid JSON only."
)

PROMPT = """Generate {n} HR / behavioral interview questions for a candidate applying for
the role: "{role}".

Personalize using the resume summary below. Mix motivation, teamwork, conflict, and
strengths/weaknesses. Return JSON with this exact shape:

{{ "questions": ["...", "..."] }}

RESUME SUMMARY:
\"\"\"
{resume_text}
\"\"\"
"""


class HRAgent(BaseAgent):
    name = "hr_agent"
    num_questions = 3

    async def run(self, state: InterviewState) -> InterviewState:
        result = await self.llm.generate_json(
            PROMPT.format(
                n=self.num_questions,
                role=state.get("role", "the role"),
                resume_text=state["resume_text"][:6000],
            ),
            system=SYSTEM,
        )
        questions = result.get("questions", [])[: self.num_questions]
        transcript = list(state.get("transcript", []))
        for q in questions:
            transcript.append(
                QAExchange(round="hr", question=str(q), answer=None, score=None, evaluation=None)
            )
        return {"transcript": transcript}  # type: ignore[return-value]
