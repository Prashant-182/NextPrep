from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.resume import Resume


class ResumeRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(
        self, *, user_id: int, filename: str, file_path: str, raw_text: str
    ) -> Resume:
        resume = Resume(
            user_id=user_id, filename=filename, file_path=file_path, raw_text=raw_text
        )
        self.db.add(resume)
        await self.db.commit()
        await self.db.refresh(resume)
        return resume

    async def get(self, resume_id: int, user_id: int) -> Resume | None:
        result = await self.db.execute(
            select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def list_for_user(self, user_id: int) -> list[Resume]:
        result = await self.db.execute(
            select(Resume).where(Resume.user_id == user_id).order_by(Resume.created_at.desc())
        )
        return list(result.scalars().all())

    async def set_analysis(
        self, resume: Resume, analysis: dict[str, Any], ats_score: int
    ) -> Resume:
        resume.analysis = analysis
        resume.ats_score = ats_score
        await self.db.commit()
        await self.db.refresh(resume)
        return resume
