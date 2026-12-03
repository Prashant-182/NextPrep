import Editor from "@monaco-editor/react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { MagneticButton } from "@/components/motion/MagneticButton";
import { api } from "@/lib/api";
import { CodeEvaluation } from "@/types/interview";

const LANGUAGES = ["python", "java", "cpp", "javascript"] as const;

const STARTER: Record<string, string> = {
  python: "def solution():\n    # your code here\n    pass\n",
  java: "class Solution {\n    // your code here\n}\n",
  cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\n// your code here\n",
  javascript: "function solution() {\n  // your code here\n}\n",
};

interface Props {
  interviewId: string;
  questionId: number;
  answered: boolean;
  onEvaluated: () => void;
}

export function CodingQuestion({ interviewId, questionId, answered, onEvaluated }: Props) {
  const [language, setLanguage] = useState<string>("python");
  const [code, setCode] = useState<string>(STARTER.python);
  const [result, setResult] = useState<CodeEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const evaluate = useMutation({
    mutationFn: async () =>
      (
        await api.post(`/interviews/${interviewId}/code`, {
          question_id: questionId,
          language,
          code,
        })
      ).data as CodeEvaluation,
    onSuccess: (data) => {
      setResult(data);
      setError(null);
      onEvaluated();
    },
    onError: (err: any) =>
      setError(err.response?.data?.detail ?? "Evaluation failed"),
  });

  function changeLanguage(lang: string) {
    setLanguage(lang);
    // Only replace with starter if the user hasn't written anything meaningful.
    if (Object.values(STARTER).includes(code)) setCode(STARTER[lang]);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <label className="text-sm text-slate-400">Language</label>
        <select
          className="input w-auto"
          value={language}
          onChange={(e) => changeLanguage(e.target.value)}
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        {answered && <span className="text-sm text-emerald-400">✓ Submitted</span>}
      </div>

      <div className="overflow-hidden rounded-lg border border-cyan-400/20 shadow-[0_0_24px_-12px_rgba(34,211,238,0.6)]">
        <Editor
          height="320px"
          language={language === "cpp" ? "cpp" : language}
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            scrollBeyondLastLine: false,
          }}
        />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <MagneticButton
        className="btn-primary"
        strength={0.25}
        disabled={evaluate.isPending || !code.trim()}
        onClick={() => evaluate.mutate()}
      >
        {evaluate.isPending ? "Evaluating…" : answered ? "Re-evaluate" : "Submit & evaluate"}
      </MagneticButton>

      {result && (
        <div className="hud-corners card space-y-2">
          <div className="flex items-center gap-4">
            <span className="text-gradient neon-text font-display text-2xl font-bold">{result.score}/100</span>
            {result.correct !== null && (
              <span
                className={result.correct ? "text-emerald-400" : "text-amber-400"}
              >
                {result.correct ? "Looks correct" : "Not fully correct"}
              </span>
            )}
          </div>
          <div className="flex gap-6 text-sm text-slate-300">
            {result.time_complexity && <span>Time: {result.time_complexity}</span>}
            {result.space_complexity && <span>Space: {result.space_complexity}</span>}
          </div>
          {result.feedback && <p className="text-sm text-slate-300">{result.feedback}</p>}
          {result.issues.length > 0 && (
            <ul className="list-inside list-disc text-sm text-amber-300">
              {result.issues.map((it, i) => (
                <li key={i}>{it}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
