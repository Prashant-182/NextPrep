export type InterviewStatus =
  | "created"
  | "in_progress"
  | "completed"
  | "failed";

export type QuestionRound = "hr" | "technical" | "coding";

export interface Question {
  id: number;
  round: QuestionRound;
  order_index: number;
  text: string;
  answered: boolean;
}

export interface Feedback {
  overall_score: number;
  hr_score: number | null;
  technical_score: number | null;
  coding_score: number | null;
  communication_score: number | null;
  summary: string;
  details: {
    strengths?: string[];
    weaknesses?: string[];
    recommendations?: string[];
  } | null;
}

export interface RoadmapWeek {
  week: number;
  focus: string;
  topics: string[];
  resources: string[];
}

export interface Interview {
  id: number;
  role: string;
  status: InterviewStatus;
  questions: Question[];
  feedback: Feedback | null;
  roadmap: RoadmapWeek[];
}

export interface CodeEvaluation {
  score: number;
  correct: boolean | null;
  time_complexity: string | null;
  space_complexity: string | null;
  issues: string[];
  feedback: string | null;
}

export interface Analytics {
  total_interviews: number;
  completed_interviews: number;
  average_overall: number;
  best_overall: number;
  skill_averages: {
    hr: number;
    technical: number;
    coding: number;
    communication: number;
  };
  trend: { interview_id: number; role: string; overall_score: number }[];
  focus_areas: string[];
}

export interface InterviewSummary {
  id: number;
  role: string;
  status: InterviewStatus;
  overall_score: number | null;
}
