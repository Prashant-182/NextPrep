from typing import Any

from pydantic import BaseModel, Field

from app.models.interview import InterviewStatus
from app.models.question import QuestionRound


class InterviewCreate(BaseModel):
    role: str = Field(min_length=2, max_length=150)
    resume_id: int
    job_description_text: str | None = Field(default=None, max_length=20000)
    job_title: str | None = Field(default=None, max_length=255)


class AnswerSubmit(BaseModel):
    question_id: int
    text: str = Field(min_length=1, max_length=10000)


class CodeSubmit(BaseModel):
    question_id: int
    language: str = Field(default="python", max_length=30)
    code: str = Field(min_length=1, max_length=20000)


class CodeEvaluationOut(BaseModel):
    score: int
    correct: bool | None = None
    time_complexity: str | None = None
    space_complexity: str | None = None
    issues: list[str] = []
    feedback: str | None = None


class QuestionOut(BaseModel):
    id: int
    round: QuestionRound
    order_index: int
    text: str
    answered: bool = False

    model_config = {"from_attributes": True}


class FeedbackOut(BaseModel):
    overall_score: int
    hr_score: int | None = None
    technical_score: int | None = None
    coding_score: int | None = None
    communication_score: int | None = None
    summary: str
    details: dict[str, Any] | None = None

    model_config = {"from_attributes": True}


class RoadmapWeek(BaseModel):
    week: int
    focus: str
    topics: list[str] = []
    resources: list[str] = []


class InterviewOut(BaseModel):
    id: int
    role: str
    status: InterviewStatus
    questions: list[QuestionOut] = []
    feedback: FeedbackOut | None = None
    roadmap: list[RoadmapWeek] = []

    model_config = {"from_attributes": True}


class InterviewSummary(BaseModel):
    id: int
    role: str
    status: InterviewStatus
    overall_score: int | None = None

    model_config = {"from_attributes": True}
