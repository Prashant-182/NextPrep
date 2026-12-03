"""Resume Agent — parses the resume text into structured data and an ATS score."""
from app.ai.agents.base import BaseAgent
from app.ai.state import InterviewState

SYSTEM = (
    "You are an expert technical recruiter and ATS (Applicant Tracking System) analyzer. "
    "You extract structured information from resumes and score them objectively. "
    "Always respond with valid JSON only."
)

PROMPT = """Analyze the following resume and return a JSON object with EXACTLY this shape:

{{
  "skills": ["..."],
  "projects": [{{"name": "...", "description": "...", "tech": ["..."]}}],
  "experience": [{{"title": "...", "org": "...", "duration": "...", "summary": "..."}}],
  "education": ["..."],
  "ats_score": <integer 0-100>,
  "missing_skills": ["..."],
  "improvement_suggestions": ["..."]
}}

Scoring guidance:
- ats_score reflects formatting clarity, keyword coverage, quantified impact, and relevance.
- missing_skills are commonly-expected skills for this candidate's target roles that are absent.

RESUME:
\"\"\"
{resume_text}
\"\"\"
"""


class ResumeAgent(BaseAgent):
    name = "resume_agent"

    async def run(self, state: InterviewState) -> InterviewState:
        analysis = await self.llm.generate_json(
            PROMPT.format(resume_text=state["resume_text"][:12000]), system=SYSTEM
        )
        ats = analysis.get("ats_score", 0)
        try:
            ats = int(ats)
        except (TypeError, ValueError):
            ats = 0
        return {"resume_analysis": analysis, "ats_score": ats}  # type: ignore[return-value]
