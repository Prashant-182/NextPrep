"""FastAPI dependencies: DB session wiring, current-user extraction, and service factories.

Wiring repositories → services here (rather than inside services) keeps the dependency
graph explicit and makes everything trivial to override in tests.
"""
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User
from app.repositories.interview_repository import InterviewRepository
from app.repositories.job_description_repository import JobDescriptionRepository
from app.repositories.resume_repository import ResumeRepository
from app.repositories.user_repository import UserRepository
from app.services.analytics_service import AnalyticsService
from app.services.auth_service import AuthService
from app.services.interview_service import InterviewService
from app.services.resume_service import ResumeService

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/login")


# ─── Current user ──────────────────────────────────────
async def get_current_user(
    token: str = Depends(oauth2_scheme), db: AsyncSession = Depends(get_db)
) -> User:
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_access_token(token)
        user_id = int(payload.get("sub", 0))
    except (jwt.PyJWTError, ValueError):
        raise credentials_exc

    user = await UserRepository(db).get_by_id(user_id)
    if user is None or not user.is_active:
        raise credentials_exc
    return user


# ─── Service factories ─────────────────────────────────
def get_auth_service(db: AsyncSession = Depends(get_db)) -> AuthService:
    return AuthService(UserRepository(db))


def get_resume_service(db: AsyncSession = Depends(get_db)) -> ResumeService:
    return ResumeService(ResumeRepository(db))


def get_interview_service(db: AsyncSession = Depends(get_db)) -> InterviewService:
    return InterviewService(
        InterviewRepository(db),
        ResumeRepository(db),
        JobDescriptionRepository(db),
    )


def get_analytics_service(db: AsyncSession = Depends(get_db)) -> AnalyticsService:
    return AnalyticsService(InterviewRepository(db))
