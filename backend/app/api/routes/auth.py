from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_auth_service, get_current_user
from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest, Token, UserOut
from app.services.auth_service import AuthError, AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(
    data: RegisterRequest, service: AuthService = Depends(get_auth_service)
) -> Token:
    """Create a new account with a unique username and a password."""
    try:
        user = await service.register(data.username, data.password)
    except AuthError as exc:
        # Username already taken → 409 Conflict.
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    return Token(access_token=service.issue_token(user), user=UserOut.model_validate(user))


@router.post("/login", response_model=Token)
async def login(
    data: LoginRequest, service: AuthService = Depends(get_auth_service)
) -> Token:
    """Authenticate with an existing username + password."""
    try:
        user = await service.login(data.username, data.password)
    except AuthError as exc:
        # Bad credentials / disabled → 401 Unauthorized.
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc))
    return Token(access_token=service.issue_token(user), user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
async def me(current_user: User = Depends(get_current_user)) -> UserOut:
    return UserOut.model_validate(current_user)
