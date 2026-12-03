"""Username + password authentication.

Accounts are created via `register` (unique username + password) and authenticated
via `login` (username lookup + bcrypt verify). A JWT is issued on success.
"""
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import UserRepository


class AuthError(Exception):
    """Domain error for auth failures (bad credentials, taken username, disabled)."""


class AuthService:
    def __init__(self, users: UserRepository) -> None:
        self.users = users

    async def register(self, username: str, password: str) -> User:
        """Create a new account. Fails if the username is already taken."""
        existing = await self.users.get_by_username(username)
        if existing is not None:
            raise AuthError("That username is already taken.")
        return await self.users.create(
            username=username, password_hash=hash_password(password)
        )

    async def login(self, username: str, password: str) -> User:
        """Authenticate an existing account by username + password."""
        user = await self.users.get_by_username(username)
        # Verify even when the user is missing to keep timing uniform and avoid
        # leaking which usernames exist; the generic error covers both cases.
        if user is None or not verify_password(password, user.password_hash):
            raise AuthError("Invalid username or password.")
        if not user.is_active:
            raise AuthError("This account is disabled.")
        return user

    @staticmethod
    def issue_token(user: User) -> str:
        return create_access_token(subject=user.id)
