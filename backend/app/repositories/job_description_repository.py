from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.job_description import JobDescription


class JobDescriptionRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(
        self, *, user_id: int, title: str, raw_text: str, company: str | None = None
    ) -> JobDescription:
        jd = JobDescription(
            user_id=user_id, title=title, company=company, raw_text=raw_text
        )
        self.db.add(jd)
        await self.db.commit()
        await self.db.refresh(jd)
        return jd

    async def set_match(self, jd: JobDescription, match_result: dict[str, Any]) -> None:
        jd.match_result = match_result
        await self.db.commit()
