"""Technical Interview Agent — generates technical questions from resume + JD + role.

Questions are graded in difficulty (easy → hard) and grounded in the candidate's actual
skills/projects so they can't be answered generically.
"""
from app.ai.agents.base import BaseAgent
from app.ai.state import InterviewState, QAExchange

SYSTEM = (
    "You are a senior technical interviewer. You ask precise, role-relevant questions "
    "grounded in the candidate's actual skills and projects, progressing from easy to hard. "
    "Always respond with valid JSON only."
)

PROMPT = """Generate {n} technical interview questions for the role: "{role}".

Ground them in the candidate's skills/projects below and the job description (if any).
Progress from easy to hard. Avoid trivia; prefer questions that probe understanding.
Return JSON with this exact shape:

{{ "questions": ["...", "..."] }}

RESUME:
\"\"\"
{resume_text}
\"\"\"

JOB DESCRIPTION (optional):
\"\"\"
{jd_text}
\"\"\"
"""


class TechnicalAgent(BaseAgent):
    name = "technical_agent"
    num_questions = 4

    async def run(self, state: InterviewState) -> InterviewState:
        result = await self.llm.generate_json(
            PROMPT.format(
                n=self.num_questions,
                role=state.get("role", "the role"),
                resume_text=state["resume_text"][:6000],
                jd_text=(state.get("job_description_text") or "N/A")[:4000],
            ),
            system=SYSTEM,
        )
        questions = result.get("questions", [])[: self.num_questions]
        transcript = list(state.get("transcript", []))
        for q in questions:
            transcript.append(
                QAExchange(
                    round="technical", question=str(q), answer=None, score=None, evaluation=None
                )
            )
        return {"transcript": transcript}  # type: ignore[return-value]
