from sqlalchemy import ForeignKey
from sqlalchemy import JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class LearningPlan(Base):
    __tablename__ = "learning_plans"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    interview_id: Mapped[int] = mapped_column(
        ForeignKey("interviews.id", ondelete="CASCADE"), unique=True, nullable=False
    )

    # Roadmap Agent output: {"weeks": [{week, focus, topics, resources}, ...]}
    plan: Mapped[dict] = mapped_column(JSON, nullable=False)

    interview: Mapped["Interview"] = relationship(  # noqa: F821
        back_populates="learning_plan"
    )
