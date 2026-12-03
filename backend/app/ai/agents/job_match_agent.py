"""Job Match Agent — compares resume vs job description, produces match % and gaps.

If no job description was provided for this interview, it no-ops gracefully so the graph
can still run a general interview.
"""
from app.ai.agents.base import BaseAgent
from app.ai.state import InterviewState

SYSTEM = (
    "You are an expert at matching candidate resumes to job descriptions. "
    "You are objective and specific. Always respond with valid JSON only."
)

PROMPT = """Compare the RESUME against the JOB DESCRIPTION and return JSON with this shape:

{{
  "match_percentage": <integer 0-100>,
  "matched_skills": ["..."],
  "missing_skills": ["..."],
  "improvement_suggestions": ["..."]
}}

RESUME:
\"\"\"
{resume_text}
\"\"\"

JOB DESCRIPTION:
\"\"\"
{jd_text}
\"\"\"
"""


class JobMatchAgent(BaseAgent):
    name = "job_match_agent"

    async def run(self, state: InterviewState) -> InterviewState:
        jd = state.get("job_description_text")
        if not jd:
            self.log.info("no job description — skipping match")
            return {}  # type: ignore[return-value]
        result = await self.llm.generate_json(
            PROMPT.format(resume_text=state["resume_text"][:8000], jd_text=jd[:6000]),
            system=SYSTEM,
        )
        return {"job_match": result}  # type: ignore[return-value]
