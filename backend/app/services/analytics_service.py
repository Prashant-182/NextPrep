"""Progress analytics: aggregates a user's completed interviews into dashboard metrics.

Pure computation over data the interview repository already returns — no extra LLM calls,
so the dashboard stays fast and free to load.
"""
from app.models.interview import InterviewStatus
from app.repositories.interview_repository import InterviewRepository
from app.schemas.analytics import AnalyticsOut, SkillAverages, TrendPoint


def _avg(values: list[int]) -> int:
    nums = [v for v in values if v is not None]
    return round(sum(nums) / len(nums)) if nums else 0


class AnalyticsService:
    def __init__(self, interviews: InterviewRepository) -> None:
        self.interviews = interviews

    async def for_user(self, user_id: int) -> AnalyticsOut:
        all_interviews = await self.interviews.list_for_user(user_id)
        completed = [
            i
            for i in all_interviews
            if i.status == InterviewStatus.COMPLETED and i.feedback is not None
        ]

        overalls = [i.feedback.overall_score for i in completed]

        # Trend is chronological (list_for_user returns newest-first).
        trend = [
            TrendPoint(
                interview_id=i.id, role=i.role, overall_score=i.feedback.overall_score
            )
            for i in reversed(completed)
        ]

        skill_averages = SkillAverages(
            hr=_avg([i.feedback.hr_score for i in completed]),
            technical=_avg([i.feedback.technical_score for i in completed]),
            coding=_avg([i.feedback.coding_score for i in completed]),
            communication=_avg([i.feedback.communication_score for i in completed]),
        )

        # Focus areas: dedup weaknesses from the most recent few completed interviews.
        focus: list[str] = []
        for i in completed[:3]:
            details = i.feedback.details or {}
            for w in details.get("weaknesses", []):
                if w not in focus:
                    focus.append(w)

        return AnalyticsOut(
            total_interviews=len(all_interviews),
            completed_interviews=len(completed),
            average_overall=_avg(overalls),
            best_overall=max(overalls) if overalls else 0,
            skill_averages=skill_averages,
            trend=trend,
            focus_areas=focus[:6],
        )
