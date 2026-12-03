"""Resume upload + analysis orchestration.

Validates and stores the file, extracts text, runs the Resume Agent, and persists the
structured analysis. This is where the API layer meets the AI engine.
"""
from app.ai.agents import ResumeAgent
from app.ai.state import new_state
from app.models.resume import Resume
from app.repositories.resume_repository import ResumeRepository
from app.utils.files import extract_pdf_text, save_upload, validate_pdf


class ResumeService:
    def __init__(self, resumes: ResumeRepository) -> None:
        self.resumes = resumes
        self._agent = ResumeAgent()

    async def upload_and_analyze(
        self, *, user_id: int, filename: str, content: bytes
    ) -> Resume:
        validate_pdf(filename, content)
        path = save_upload(user_id, filename, content)
        text = extract_pdf_text(path)

        resume = await self.resumes.create(
            user_id=user_id, filename=filename, file_path=path, raw_text=text
        )

        # Run the Resume Agent to produce structured analysis + ATS score.
        state = new_state(interview_id=0, role="", resume_text=text)
        result = await self._agent.run(state)
        analysis = result.get("resume_analysis", {})
        ats = int(result.get("ats_score", 0) or 0)

        return await self.resumes.set_analysis(resume, analysis, ats)

    async def list_for_user(self, user_id: int) -> list[Resume]:
        return await self.resumes.list_for_user(user_id)

    async def get(self, resume_id: int, user_id: int) -> Resume | None:
        return await self.resumes.get(resume_id, user_id)
