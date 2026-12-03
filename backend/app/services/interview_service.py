"""Interview orchestration service — the API layer's gateway to the AI engine.

Lifecycle:
  create()   → persist interview + JD, run the GENERATION graph, store questions.
  submit_answer() → attach a candidate answer to a question.
  complete() → rebuild the transcript from the DB, run the FEEDBACK graph, store the report.
"""
from app.ai.agents import CodingAgent
from app.ai.orchestrator import run_feedback, run_interview_generation
from app.ai.state import QAExchange, new_state
from app.models.interview import Interview, InterviewStatus
from app.models.question import QuestionRound
from app.repositories.interview_repository import InterviewRepository
from app.repositories.job_description_repository import JobDescriptionRepository
from app.repositories.resume_repository import ResumeRepository
from app.schemas.interview import InterviewCreate


class InterviewError(Exception):
    """Domain error for interview operations."""


class InterviewService:
    def __init__(
        self,
        interviews: InterviewRepository,
        resumes: ResumeRepository,
        job_descriptions: JobDescriptionRepository,
    ) -> None:
        self.interviews = interviews
        self.resumes = resumes
        self.job_descriptions = job_descriptions
        self._coding = CodingAgent()

    async def create(self, *, user_id: int, data: InterviewCreate) -> Interview:
        resume = await self.resumes.get(data.resume_id, user_id)
        if resume is None:
            raise InterviewError("Resume not found.")

        jd = None
        jd_id: int | None = None
        if data.job_description_text:
            jd = await self.job_descriptions.create(
                user_id=user_id,
                title=data.job_title or data.role,
                raw_text=data.job_description_text,
            )
            jd_id = jd.id

        interview = await self.interviews.create(
            user_id=user_id,
            role=data.role,
            resume_id=resume.id,
            job_description_id=jd_id,
        )

        # Run the generation pipeline (Resume → JobMatch → HR → Technical).
        state = new_state(
            interview_id=interview.id,
            role=data.role,
            resume_text=resume.raw_text,
            job_description_text=data.job_description_text,
        )
        result = await run_interview_generation(state)

        if result.get("errors"):
            await self.interviews.set_status(interview, InterviewStatus.FAILED)
            raise InterviewError(
                "Failed to generate interview: " + "; ".join(result["errors"])
            )

        # Persist generated questions in transcript order.
        items = [
            (QuestionRound(ex["round"]), idx, ex["question"])
            for idx, ex in enumerate(result.get("transcript", []))
        ]
        if not items:
            await self.interviews.set_status(interview, InterviewStatus.FAILED)
            raise InterviewError("No questions were generated.")
        await self.interviews.add_questions(interview.id, items)

        # Persist job-match result if we produced one.
        if jd is not None and result.get("job_match"):
            await self.job_descriptions.set_match(jd, result["job_match"])

        await self.interviews.set_status(interview, InterviewStatus.IN_PROGRESS)
        return await self.interviews.get(interview.id, user_id)  # type: ignore[return-value]

    async def submit_answer(
        self, *, user_id: int, interview_id: int, question_id: int, text: str
    ) -> None:
        question = await self.interviews.get_question(question_id)
        if question is None or question.interview.id != interview_id:
            raise InterviewError("Question not found.")
        if question.interview.user_id != user_id:
            raise InterviewError("Not authorized for this question.")
        await self.interviews.upsert_answer(question=question, text=text)

    async def complete(self, *, user_id: int, interview_id: int) -> Interview:
        interview = await self.interviews.get(interview_id, user_id)
        if interview is None:
            raise InterviewError("Interview not found.")

        # Idempotent: if already completed, return the existing report instead of
        # regenerating (and violating the one-feedback-per-interview constraint).
        if interview.status == InterviewStatus.COMPLETED and interview.feedback is not None:
            return interview

        # Rebuild the transcript from persisted questions + answers.
        transcript: list[QAExchange] = []
        for q in sorted(interview.questions, key=lambda x: x.order_index):
            transcript.append(
                QAExchange(
                    round=q.round.value,
                    question=q.text,
                    answer=q.answer.text if q.answer else None,
                    score=q.answer.score if q.answer else None,
                    evaluation=q.answer.evaluation if q.answer else None,
                )
            )

        state = new_state(
            interview_id=interview.id, role=interview.role, resume_text=""
        )
        state["transcript"] = transcript
        result = await run_feedback(state)

        fb = result.get("feedback")
        if not fb:
            raise InterviewError("Feedback generation failed.")

        def _int(v: object, default: int = 0) -> int:
            try:
                return int(v)  # type: ignore[arg-type]
            except (TypeError, ValueError):
                return default

        await self.interviews.save_feedback(
            interview_id=interview.id,
            overall=_int(fb.get("overall_score")),
            hr=_int(fb.get("hr_score")) or None,
            technical=_int(fb.get("technical_score")) or None,
            coding=_int(fb.get("coding_score")) or None,
            communication=_int(result.get("communication_score")) or None,
            summary=str(fb.get("summary", "")),
            details={
                "strengths": fb.get("strengths", []),
                "weaknesses": fb.get("weaknesses", []),
                "recommendations": fb.get("recommendations", []),
                "communication": result.get("communication", {}),
            },
        )

        # Persist the learning roadmap produced by the Roadmap agent.
        roadmap = result.get("roadmap")
        if roadmap:
            await self.interviews.save_learning_plan(
                interview_id=interview.id, plan=roadmap
            )

        await self.interviews.set_status(interview, InterviewStatus.COMPLETED)
        # Re-fetch with populate_existing so the response reflects the just-saved
        # feedback + roadmap rather than the stale identity-map copy.
        return await self.interviews.get(  # type: ignore[return-value]
            interview.id, user_id, fresh=True
        )

    async def evaluate_code(
        self,
        *,
        user_id: int,
        interview_id: int,
        question_id: int,
        language: str,
        code: str,
    ) -> dict:
        """Evaluate a coding-round submission and store it as the question's answer.

        The code becomes the answer text and the analysis is stored on the answer, so the
        coding round flows into the final transcript exactly like HR/Technical rounds.
        """
        question = await self.interviews.get_question(question_id)
        if question is None or question.interview.id != interview_id:
            raise InterviewError("Question not found.")
        if question.interview.user_id != user_id:
            raise InterviewError("Not authorized for this question.")
        if question.round != QuestionRound.CODING:
            raise InterviewError("This question is not a coding question.")

        analysis = await self._coding.evaluate_code(
            question=question.text, language=language, code=code
        )
        analysis["language"] = language
        try:
            score = int(analysis.get("score", 0))
        except (TypeError, ValueError):
            score = 0

        await self.interviews.upsert_answer(
            question=question, text=code, evaluation=analysis, score=score
        )
        return analysis

    async def get(self, *, user_id: int, interview_id: int) -> Interview | None:
        return await self.interviews.get(interview_id, user_id)

    async def list_for_user(self, user_id: int) -> list[Interview]:
        return await self.interviews.list_for_user(user_id)
