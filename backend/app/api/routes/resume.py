from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.ai.llm.base import LLMError
from app.api.deps import get_current_user, get_resume_service
from app.models.user import User
from app.schemas.resume import ResumeOut, ResumeSummary
from app.services.resume_service import ResumeService
from app.utils.files import FileValidationError

router = APIRouter(prefix="/resumes", tags=["resumes"])


@router.post("", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    service: ResumeService = Depends(get_resume_service),
) -> ResumeOut:
    content = await file.read()
    try:
        resume = await service.upload_and_analyze(
            user_id=current_user.id, filename=file.filename or "resume.pdf", content=content
        )
    except FileValidationError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))
    except LLMError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Resume analysis failed: the AI service is unavailable. "
            "Check that GEMINI_API_KEY is set correctly.",
        )
    return ResumeOut.model_validate(resume)


@router.get("", response_model=list[ResumeSummary])
async def list_resumes(
    current_user: User = Depends(get_current_user),
    service: ResumeService = Depends(get_resume_service),
) -> list[ResumeSummary]:
    resumes = await service.list_for_user(current_user.id)
    return [ResumeSummary.model_validate(r) for r in resumes]


@router.get("/{resume_id}", response_model=ResumeOut)
async def get_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    service: ResumeService = Depends(get_resume_service),
) -> ResumeOut:
    resume = await service.get(resume_id, current_user.id)
    if resume is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    return ResumeOut.model_validate(resume)
