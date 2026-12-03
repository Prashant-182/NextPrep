from pydantic import BaseModel, Field, field_validator


def _normalize_username(v: str) -> str:
    v = v.strip().lower()
    if not v.replace("_", "").replace("-", "").isalnum():
        raise ValueError(
            "Username may only contain letters, numbers, underscore and hyphen."
        )
    return v


class RegisterRequest(BaseModel):
    """Create a new account: a unique username and a password."""

    username: str = Field(min_length=3, max_length=50)
    # 72 is bcrypt's effective maximum (bytes beyond it are ignored).
    password: str = Field(min_length=6, max_length=72)

    @field_validator("username")
    @classmethod
    def normalize(cls, v: str) -> str:
        return _normalize_username(v)


class LoginRequest(BaseModel):
    """Authenticate with an existing username + password."""

    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=1, max_length=72)

    @field_validator("username")
    @classmethod
    def normalize(cls, v: str) -> str:
        return _normalize_username(v)


class UserOut(BaseModel):
    id: int
    username: str
    is_active: bool

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
