"""The Interview Orchestrator, built with LangGraph.

Two graphs make up the MVP pipeline, split around the point where a human must act:

  1. GENERATION graph  (runs before the candidate answers)
       START → resume → job_match → hr → technical → coding → END
     Produces resume analysis, job match, and the HR + Technical + Coding questions.

  2. FEEDBACK graph     (runs after every answer is collected)
       START → communication → feedback → roadmap → END
     Assesses communication, aggregates the transcript into a scored report, then builds a
     personalized learning roadmap targeting the identified weaknesses.

Splitting here is the honest way to model a real interview: an LLM graph can't block for a
human, so we run to the point of needing input, hand off to the API, then resume. Adding the
Coding or Communication agents later is just inserting nodes — the surrounding code is unchanged.
"""
from langgraph.graph import END, START, StateGraph

from app.ai.agents import (
    CodingAgent,
    CommunicationAgent,
    FeedbackAgent,
    HRAgent,
    JobMatchAgent,
    ResumeAgent,
    RoadmapAgent,
    TechnicalAgent,
)
from app.ai.state import InterviewState


def _build_generation_graph():
    graph = StateGraph(InterviewState)

    resume = ResumeAgent()
    job_match = JobMatchAgent()
    hr = HRAgent()
    technical = TechnicalAgent()
    coding = CodingAgent()

    for agent in (resume, job_match, hr, technical, coding):
        graph.add_node(agent.name, agent)

    graph.add_edge(START, resume.name)
    graph.add_edge(resume.name, job_match.name)
    graph.add_edge(job_match.name, hr.name)
    graph.add_edge(hr.name, technical.name)
    graph.add_edge(technical.name, coding.name)
    graph.add_edge(coding.name, END)

    return graph.compile()


def _build_feedback_graph():
    graph = StateGraph(InterviewState)

    communication = CommunicationAgent()
    feedback = FeedbackAgent()
    roadmap = RoadmapAgent()

    for agent in (communication, feedback, roadmap):
        graph.add_node(agent.name, agent)

    graph.add_edge(START, communication.name)
    graph.add_edge(communication.name, feedback.name)
    graph.add_edge(feedback.name, roadmap.name)
    graph.add_edge(roadmap.name, END)

    return graph.compile()


# Compiled once at import — graphs are stateless and reusable across requests.
_GENERATION_GRAPH = _build_generation_graph()
_FEEDBACK_GRAPH = _build_feedback_graph()


async def run_interview_generation(state: InterviewState) -> InterviewState:
    """Run Resume → JobMatch → HR → Technical and return the enriched state."""
    return await _GENERATION_GRAPH.ainvoke(state)


async def run_feedback(state: InterviewState) -> InterviewState:
    """Run the Feedback agent over a completed transcript."""
    return await _FEEDBACK_GRAPH.ainvoke(state)
