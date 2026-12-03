from sqlalchemy import ForeignKey, Text
from sqlalchemy import JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Answer(Base):
    __tablename__ = "answers"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    question_id: Mapped[int] = mapped_column(
        ForeignKey("questions.id", ondelete="CASCADE"), unique=True, nullable=False
    )

    text: Mapped[str] = mapped_column(Text, nullable=False)

    # Per-answer evaluation from the interview agent (score, notes, strengths, gaps).
    evaluation: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    score: Mapped[int | None] = mapped_column(nullable=True)

    question: Mapped["Question"] = relationship(back_populates="answer")  # noqa: F821
