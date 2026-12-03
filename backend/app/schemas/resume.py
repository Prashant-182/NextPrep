from typing import Any

from pydantic import BaseModel


class ResumeOut(BaseModel):
    id: int
    filename: str
    ats_score: int | None = None
    analysis: dict[str, Any] | None = None

    model_config = {"from_attributes": True}


class ResumeSummary(BaseModel):
    id: int
    filename: str
    ats_score: int | None = None

    model_config = {"from_attributes": True}
