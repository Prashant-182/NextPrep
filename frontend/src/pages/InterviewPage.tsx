import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { motion } from "framer-motion";

import { CodingQuestion } from "@/components/CodingQuestion";
import { FeedbackReport } from "@/components/FeedbackReport";
import { MagneticButton } from "@/components/motion/MagneticButton";
import {
  IconArrowRight,
  IconChat,
  IconCheck,
  IconCode,
  IconBrain,
} from "@/components/icons";
import { api } from "@/lib/api";
import { Interview } from "@/types/interview";

const ROUND = {
  hr: { label: "HR Round", icon: IconChat, tint: "bg-brand-500/15 text-brand-300" },
  technical: { label: "Technical Round", icon: IconBrain, tint: "bg-indigo-500/15 text-indigo-300" },
  coding: { label: "Coding Round", icon: IconCode, tint: "bg-accent-500/15 text-accent-400" },
} as const;

export function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { data: interview, isLoading } = useQuery<Interview>({
    queryKey: ["interview", id],
    queryFn: async () => (await api.get(`/interviews/${id}`)).data,
  });

  const questions = useMemo(() => interview?.questions ?? [], [interview]);
  const answeredCount = questions.filter((q) => q.answered).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;
  const current = questions[index];

  const submitAnswer = useMutation({
    mutationFn: async (text: string) =>
      api.post(`/interviews/${id}/answers`, { question_id: current!.id, text }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["interview", id] });
      setDraft("");
      setError(null);
      if (index < questions.length - 1) setIndex((i) => i + 1);
    },
    onError: (err: any) => setError(err.response?.data?.detail ?? "Failed to save answer"),
  });

  const complete = useMutation({
    mutationFn: async () => api.post(`/interviews/${id}/complete`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["interview", id] });
      await queryClient.invalidateQueries({ queryKey: ["interviews"] });
      await queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
    onError: (err: any) => setError(err.response?.data?.detail ?? "Failed to generate feedback"),
  });

  if (isLoading || !interview) return <p className="text-slate-400">Loading interview…</p>;

  if (interview.status === "completed" && interview.feedback) {
    return (
      <div className="space-y-6">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide text-cyan-300 transition-colors hover:text-cyan-200">
          ← Back to dashboard
        </Link>
        <FeedbackReport feedback={interview.feedback} role={interview.role} roadmap={interview.roadmap} />
      </div>
    );
  }

  const meta = current ? ROUND[current.round] : null;
  const pct = questions.length ? (answeredCount / questions.length) * 100 : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide text-cyan-300 transition-colors hover:text-cyan-200">
          ← Back to dashboard
        </Link>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">{interview.role}</h1>
      </div>

      {/* Progress */}
      <div>
        <div className="mb-1.5 flex justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
          <span>Question {index + 1} of {questions.length}</span>
          <span className="text-cyan-300">{answeredCount} answered</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full border border-white/10 bg-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-brand-500 to-accent-500 shadow-[0_0_16px_rgba(34,211,238,0.7)] transition-all duration-700 ease-expo"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {current && meta && (
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="hud-corners card space-y-4"
        >
          <span className={`chip ${meta.tint} !border-transparent`}>
            <meta.icon width={14} height={14} />
            {meta.label}
          </span>
          <p className="whitespace-pre-wrap text-lg leading-relaxed">{current.text}</p>

          {current.round === "coding" ? (
            <CodingQuestion
              interviewId={id!}
              questionId={current.id}
              answered={current.answered}
              onEvaluated={() => queryClient.invalidateQueries({ queryKey: ["interview", id] })}
            />
          ) : current.answered ? (
            <p className="flex items-center gap-1.5 text-sm text-emerald-400">
              <IconCheck width={16} height={16} /> Answered
            </p>
          ) : (
            <>
              <textarea
                className="input min-h-40 resize-y"
                placeholder="Type your answer…"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <div className="flex justify-between">
                <button className="btn-ghost" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
                  Previous
                </button>
                <MagneticButton
                  className="btn-primary"
                  strength={0.25}
                  disabled={!draft.trim() || submitAnswer.isPending}
                  onClick={() => submitAnswer.mutate(draft.trim())}
                >
                  {submitAnswer.isPending ? "Saving…" : "Submit answer"}
                </MagneticButton>
              </div>
            </>
          )}

          {current.answered && index < questions.length - 1 && (
            <button className="btn-ghost w-full" onClick={() => setIndex((i) => i + 1)}>
              Next question <IconArrowRight width={16} height={16} />
            </button>
          )}
        </motion.div>
      )}

      {/* Finish */}
      <div className="card flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wide">Finish &amp; get your report</p>
          <p className="text-sm text-slate-400">
            {allAnswered
              ? "All questions answered — generate your feedback."
              : `Answer all ${questions.length} questions to finish.`}
          </p>
        </div>
        <MagneticButton
          className="btn-primary shrink-0"
          strength={0.3}
          disabled={!allAnswered || complete.isPending}
          onClick={() => complete.mutate()}
        >
          {complete.isPending ? "Evaluating…" : "Finish interview"}
        </MagneticButton>
      </div>
    </div>
  );
}
