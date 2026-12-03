"""Coding Interview Agent — generates coding questions and evaluates submitted code.

Two responsibilities:
  • run(state)              → generate DSA/SQL coding questions (adds them to the transcript).
  • evaluate_code(...)      → analyze a code submission (correctness, complexity, feedback).

Code is *analyzed by the LLM*, not executed. Running untrusted code safely needs a sandbox
(a Milestone-2/3 concern); until then, LLM analysis is the honest, safe approach and the
evaluate_code contract stays identical when a real executor is added behind it.
"""
from typing import Any

from app.ai.agents.base import BaseAgent
from app.ai.state import InterviewState, QAExchange

GEN_SYSTEM = (
    "You are a senior coding interviewer. You create clear, self-contained coding problems "
    "(DSA or SQL) appropriate to the candidate's target role. Always respond with valid JSON only."
)

GEN_PROMPT = """Generate {n} coding interview questions for the role: "{role}".

Prefer DSA problems (arrays, strings, hashmaps, trees) at easy–medium difficulty, or one SQL
question if the role is data-oriented. Each question must be solvable in a single function.
Return JSON with this exact shape:

{{ "questions": ["<full problem statement>", "..."] }}

CANDIDATE SKILLS (from resume):
\"\"\"
{resume_text}
\"\"\"
"""

EVAL_SYSTEM = (
    "You are a precise code reviewer. You judge correctness against the problem, estimate "
    "time and space complexity, and give actionable feedback. Always respond with valid JSON only."
)

EVAL_PROMPT = """Evaluate the candidate's solution.

PROBLEM:
\"\"\"
{question}
\"\"\"

LANGUAGE: {language}

SUBMITTED CODE:
```
{code}
```

Return JSON with this exact shape:
{{
  "score": <integer 0-100>,
  "correct": <true|false>,
  "time_complexity": "e.g. O(n)",
  "space_complexity": "e.g. O(1)",
  "issues": ["..."],
  "feedback": "<2-3 sentence review>"
}}
"""


class CodingAgent(BaseAgent):
    name = "coding_agent"
    num_questions = 2

    async def run(self, state: InterviewState) -> InterviewState:
        result = await self.llm.generate_json(
            GEN_PROMPT.format(
                n=self.num_questions,
                role=state.get("role", "the role"),
                resume_text=state["resume_text"][:6000],
            ),
            system=GEN_SYSTEM,
        )
        questions = result.get("questions", [])[: self.num_questions]
        transcript = list(state.get("transcript", []))
        for q in questions:
            transcript.append(
                QAExchange(
                    round="coding", question=str(q), answer=None, score=None, evaluation=None
                )
            )
        return {"transcript": transcript}  # type: ignore[return-value]

    async def evaluate_code(
        self, *, question: str, language: str, code: str
    ) -> dict[str, Any]:
        return await self.llm.generate_json(
            EVAL_PROMPT.format(question=question, language=language, code=code[:8000]),
            system=EVAL_SYSTEM,
        )
