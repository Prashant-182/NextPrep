import enum

from sqlalchemy import Enum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class InterviewStatus(str, enum.Enum):
    CREATED = "created"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"


class Interview(Base):
    __tablename__ = "interviews"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    resume_id: Mapped[int | None] = mapped_column(
        ForeignKey("resumes.id", ondelete="SET NULL"), nullable=True
    )
    job_description_id: Mapped[int | None] = mapped_column(
        ForeignKey("job_descriptions.id", ondelete="SET NULL"), nullable=True
    )

    role: Mapped[str] = mapped_column(String(150), nullable=False)
    status: Mapped[InterviewStatus] = mapped_column(
        Enum(InterviewStatus), default=InterviewStatus.CREATED, nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="interviews")  # noqa: F821
    questions: Mapped[list["Question"]] = relationship(  # noqa: F821
        back_populates="interview", cascade="all, delete-orphan"
    )
    feedback: Mapped["Feedback | None"] = relationship(  # noqa: F821
        back_populates="interview", cascade="all, delete-orphan", uselist=False
    )
    learning_plan: Mapped["LearningPlan | None"] = relationship(  # noqa: F821
        back_populates="interview", cascade="all, delete-orphan", uselist=False
    )
