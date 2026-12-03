import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import { AnalyticsPanel } from "@/components/AnalyticsPanel";
import { ScoreRing } from "@/components/ScoreRing";
import { TiltCard } from "@/components/motion/TiltCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Reveal } from "@/components/motion/Reveal";
import { IconArrowRight, IconRocket, IconSparkles } from "@/components/icons";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { InterviewSummary } from "@/types/interview";

const STATUS_STYLES: Record<string, string> = {
  completed: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  in_progress: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  created: "border-slate-400/30 bg-slate-400/10 text-slate-300",
  failed: "border-red-400/30 bg-red-400/10 text-red-300",
};

export function DashboardPage() {
  const firstName = useAuthStore((s) => s.user?.username ?? "there");
  const { data, isLoading, error } = useQuery<InterviewSummary[]>({
    queryKey: ["interviews"],
    queryFn: async () => (await api.get("/interviews")).data,
  });

  return (
    <div className="space-y-10">
      {/* ── Hero banner ─────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="hud-corners scanlines relative overflow-hidden rounded-3xl border border-cyan-400/20 p-6 md:p-9"
        style={{
          background:
            "linear-gradient(120deg, rgba(124,58,237,0.20), rgba(8,11,31,0.5) 45%, rgba(236,44,156,0.16))",
        }}
      >
        {/* holographic sheen sweep across the banner */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -inset-y-10 left-0 w-1/3 animate-holo bg-gradient-to-r from-transparent via-cyan-300/10 to-transparent" />
        </div>

        <div className="relative flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300/80">
              // Welcome back
            </p>
            <h1 className="mt-1 font-display text-5xl font-bold tracking-tight md:text-6xl">
              Hey, <span className="text-gradient neon-text">{firstName}</span>
            </h1>
            <p className="mt-2 max-w-lg text-slate-300/90">
              Ready for another round? Run a mock interview and get instant, honest feedback.
            </p>
          </div>
          <Link to="/interviews/new" className="shrink-0">
            <MagneticButton className="btn-primary" strength={0.35}>
              <IconSparkles width={16} height={16} />
              Start new interview
            </MagneticButton>
          </Link>
        </div>
      </motion.div>

      <Reveal>
        <AnalyticsPanel />
      </Reveal>

      {/* ── History ─────────────────────────────────────────── */}
      <div>
        <Reveal>
          <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-wide">
            Interview <span className="text-gradient">history</span>
          </h2>
        </Reveal>

        {isLoading && <p className="text-slate-400">Loading…</p>}
        {error && <p className="text-red-400">Failed to load interviews.</p>}

        {data && data.length === 0 && (
          <Reveal>
            <div className="card flex flex-col items-center gap-4 py-14 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-300 shadow-glow-cyan">
                <IconRocket width={30} height={30} />
              </span>
              <div>
                <p className="font-display text-lg font-bold uppercase tracking-wide">No interviews yet</p>
                <p className="text-sm text-slate-400">
                  Upload your resume and run your first mock interview.
                </p>
              </div>
              <Link to="/interviews/new">
                <MagneticButton className="btn-primary" strength={0.3}>
                  Start your first interview
                  <IconArrowRight width={16} height={16} />
                </MagneticButton>
              </Link>
            </div>
          </Reveal>
        )}

        {data && data.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((i, idx) => (
              <Reveal key={i.id} delay={idx * 0.06}>
                <Link to={`/interviews/${i.id}`}>
                  <TiltCard className="card-hover group flex items-center justify-between" max={7}>
                    <div className="min-w-0">
                      <span
                        className={`chip mb-2 !text-[11px] capitalize ${STATUS_STYLES[i.status] ?? ""}`}
                      >
                        {i.status.replace("_", " ")}
                      </span>
                      <h3 className="truncate font-display text-base font-bold tracking-tight">{i.role}</h3>
                      <p className="mt-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-cyan-300 opacity-0 transition-opacity group-hover:opacity-100">
                        {i.status === "completed" ? "View report" : "Continue"}
                        <IconArrowRight width={13} height={13} />
                      </p>
                    </div>
                    <ScoreRing score={i.overall_score} size={64} stroke={6} />
                  </TiltCard>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
