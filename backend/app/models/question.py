import enum

from sqlalchemy import Enum, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class QuestionRound(str, enum.Enum):
    HR = "hr"
    TECHNICAL = "technical"
    CODING = "coding"  # reserved for Milestone 2


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    interview_id: Mapped[int] = mapped_column(
        ForeignKey("interviews.id", ondelete="CASCADE"), index=True, nullable=False
    )

    round: Mapped[QuestionRound] = mapped_column(Enum(QuestionRound), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    text: Mapped[str] = mapped_column(Text, nullable=False)

    interview: Mapped["Interview"] = relationship(back_populates="questions")  # noqa: F821
    answer: Mapped["Answer | None"] = relationship(  # noqa: F821
        back_populates="question", cascade="all, delete-orphan", uselist=False
    )
