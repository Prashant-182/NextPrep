from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.answer import Answer
from app.models.feedback import Feedback
from app.models.interview import Interview, InterviewStatus
from app.models.learning_plan import LearningPlan
from app.models.question import Question, QuestionRound


class InterviewRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    # ─── Interview ─────────────────────────────────────
    async def create(
        self,
        *,
        user_id: int,
        role: str,
        resume_id: int | None,
        job_description_id: int | None,
    ) -> Interview:
        interview = Interview(
            user_id=user_id,
            role=role,
            resume_id=resume_id,
            job_description_id=job_description_id,
            status=InterviewStatus.CREATED,
        )
        self.db.add(interview)
        await self.db.commit()
        await self.db.refresh(interview)
        return interview

    async def get(
        self, interview_id: int, user_id: int, *, fresh: bool = False
    ) -> Interview | None:
        stmt = (
            select(Interview)
            .where(Interview.id == interview_id, Interview.user_id == user_id)
            .options(
                selectinload(Interview.questions).selectinload(Question.answer),
                selectinload(Interview.feedback),
                selectinload(Interview.learning_plan),
            )
        )
        if fresh:
            # Overwrite any stale identity-map copy from earlier in this request (e.g. the
            # interview loaded before feedback/roadmap rows were written). Eager, in-query
            # refresh — no post-return lazy loads.
            stmt = stmt.execution_options(populate_existing=True)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def list_for_user(self, user_id: int) -> list[Interview]:
        result = await self.db.execute(
            select(Interview)
            .where(Interview.user_id == user_id)
            .options(selectinload(Interview.feedback))
            .order_by(Interview.created_at.desc())
        )
        return list(result.scalars().all())

    async def set_status(self, interview: Interview, status: InterviewStatus) -> None:
        interview.status = status
        await self.db.commit()

    # ─── Questions ─────────────────────────────────────
    async def add_questions(
        self, interview_id: int, items: list[tuple[QuestionRound, int, str]]
    ) -> list[Question]:
        questions = [
            Question(interview_id=interview_id, round=r, order_index=i, text=t)
            for (r, i, t) in items
        ]
        self.db.add_all(questions)
        await self.db.commit()
        for q in questions:
            await self.db.refresh(q)
        return questions

    async def get_question(self, question_id: int) -> Question | None:
        result = await self.db.execute(
            select(Question)
            .where(Question.id == question_id)
            .options(selectinload(Question.answer), selectinload(Question.interview))
        )
        return result.scalar_one_or_none()

    # ─── Answers ───────────────────────────────────────
    async def upsert_answer(
        self,
        *,
        question: Question,
        text: str,
        evaluation: dict[str, Any] | None = None,
        score: int | None = None,
    ) -> Answer:
        if question.answer is None:
            answer = Answer(
                question_id=question.id, text=text, evaluation=evaluation, score=score
            )
            self.db.add(answer)
        else:
            answer = question.answer
            answer.text = text
            answer.evaluation = evaluation
            answer.score = score
        await self.db.commit()
        await self.db.refresh(answer)
        return answer

    # ─── Feedback ──────────────────────────────────────
    async def save_feedback(
        self,
        *,
        interview_id: int,
        overall: int,
        hr: int | None,
        technical: int | None,
        coding: int | None,
        communication: int | None,
        summary: str,
        details: dict[str, Any] | None,
    ) -> Feedback:
        feedback = Feedback(
            interview_id=interview_id,
            overall_score=overall,
            hr_score=hr,
            technical_score=technical,
            coding_score=coding,
            communication_score=communication,
            summary=summary,
            details=details,
        )
        self.db.add(feedback)
        await self.db.commit()
        await self.db.refresh(feedback)
        return feedback

    # ─── Learning plan ─────────────────────────────────
    async def save_learning_plan(
        self, *, interview_id: int, plan: dict[str, Any]
    ) -> LearningPlan:
        learning_plan = LearningPlan(interview_id=interview_id, plan=plan)
        self.db.add(learning_plan)
        await self.db.commit()
        await self.db.refresh(learning_plan)
        return learning_plan
