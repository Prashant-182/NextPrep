from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_current_user, get_interview_service
from app.models.user import User
from app.schemas.interview import (
    AnswerSubmit,
    CodeEvaluationOut,
    CodeSubmit,
    InterviewCreate,
    InterviewOut,
    InterviewSummary,
    QuestionOut,
    RoadmapWeek,
)
from app.services.interview_service import InterviewError, InterviewService

router = APIRouter(prefix="/interviews", tags=["interviews"])


def _to_out(interview) -> InterviewOut:
    """Map the ORM interview (with loaded questions/feedback/plan) to the response schema."""
    questions = [
        QuestionOut(
            id=q.id,
            round=q.round,
            order_index=q.order_index,
            text=q.text,
            answered=q.answer is not None,
        )
        for q in sorted(interview.questions, key=lambda x: x.order_index)
    ]
    feedback = None
    if interview.feedback is not None:
        fb = interview.feedback
        feedback = {
            "overall_score": fb.overall_score,
            "hr_score": fb.hr_score,
            "technical_score": fb.technical_score,
            "coding_score": fb.coding_score,
            "communication_score": fb.communication_score,
            "summary": fb.summary,
            "details": fb.details,
        }

    roadmap: list[RoadmapWeek] = []
    if interview.learning_plan is not None:
        weeks = (interview.learning_plan.plan or {}).get("weeks", [])
        for w in weeks:
            try:
                roadmap.append(RoadmapWeek(**w))
            except Exception:  # noqa: BLE001 — tolerate imperfect LLM roadmap shapes
                continue

    return InterviewOut(
        id=interview.id,
        role=interview.role,
        status=interview.status,
        questions=questions,
        feedback=feedback,
        roadmap=roadmap,
    )


@router.post("", response_model=InterviewOut, status_code=status.HTTP_201_CREATED)
async def create_interview(
    data: InterviewCreate,
    current_user: User = Depends(get_current_user),
    service: InterviewService = Depends(get_interview_service),
) -> InterviewOut:
    try:
        interview = await service.create(user_id=current_user.id, data=data)
    except InterviewError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    return _to_out(interview)


@router.get("", response_model=list[InterviewSummary])
async def list_interviews(
    current_user: User = Depends(get_current_user),
    service: InterviewService = Depends(get_interview_service),
) -> list[InterviewSummary]:
    interviews = await service.list_for_user(current_user.id)
    return [
        InterviewSummary(
            id=i.id,
            role=i.role,
            status=i.status,
            overall_score=i.feedback.overall_score if i.feedback else None,
        )
        for i in interviews
    ]


@router.get("/{interview_id}", response_model=InterviewOut)
async def get_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    service: InterviewService = Depends(get_interview_service),
) -> InterviewOut:
    interview = await service.get(user_id=current_user.id, interview_id=interview_id)
    if interview is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview not found")
    return _to_out(interview)


@router.post("/{interview_id}/answers", status_code=status.HTTP_204_NO_CONTENT)
async def submit_answer(
    interview_id: int,
    data: AnswerSubmit,
    current_user: User = Depends(get_current_user),
    service: InterviewService = Depends(get_interview_service),
) -> None:
    try:
        await service.submit_answer(
            user_id=current_user.id,
            interview_id=interview_id,
            question_id=data.question_id,
            text=data.text,
        )
    except InterviewError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post("/{interview_id}/code", response_model=CodeEvaluationOut)
async def evaluate_code(
    interview_id: int,
    data: CodeSubmit,
    current_user: User = Depends(get_current_user),
    service: InterviewService = Depends(get_interview_service),
) -> CodeEvaluationOut:
    try:
        analysis = await service.evaluate_code(
            user_id=current_user.id,
            interview_id=interview_id,
            question_id=data.question_id,
            language=data.language,
            code=data.code,
        )
    except InterviewError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    return CodeEvaluationOut(
        score=int(analysis.get("score", 0) or 0),
        correct=analysis.get("correct"),
        time_complexity=analysis.get("time_complexity"),
        space_complexity=analysis.get("space_complexity"),
        issues=analysis.get("issues", []) or [],
        feedback=analysis.get("feedback"),
    )


@router.post("/{interview_id}/complete", response_model=InterviewOut)
async def complete_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    service: InterviewService = Depends(get_interview_service),
) -> InterviewOut:
    try:
        interview = await service.complete(
            user_id=current_user.id, interview_id=interview_id
        )
    except InterviewError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    return _to_out(interview)
