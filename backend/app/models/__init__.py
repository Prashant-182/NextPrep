"""Import all models here so Alembic's autogenerate sees them via Base.metadata."""
from app.models.answer import Answer
from app.models.feedback import Feedback
from app.models.interview import Interview, InterviewStatus
from app.models.job_description import JobDescription
from app.models.learning_plan import LearningPlan
from app.models.question import Question, QuestionRound
from app.models.resume import Resume
from app.models.user import User

__all__ = [
    "Answer",
    "Feedback",
    "Interview",
    "InterviewStatus",
    "JobDescription",
    "LearningPlan",
    "Question",
    "QuestionRound",
    "Resume",
    "User",
]
