from pydantic import BaseModel


class TrendPoint(BaseModel):
    interview_id: int
    role: str
    overall_score: int


class SkillAverages(BaseModel):
    hr: int
    technical: int
    coding: int
    communication: int


class AnalyticsOut(BaseModel):
    total_interviews: int
    completed_interviews: int
    average_overall: int
    best_overall: int
    skill_averages: SkillAverages
    trend: list[TrendPoint]
    focus_areas: list[str]  # aggregated recent weaknesses
