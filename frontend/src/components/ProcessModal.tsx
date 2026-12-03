import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

import {
  IconChart,
  IconChat,
  IconBrain,
  IconClose,
  IconCode,
  IconDoc,
  IconRocket,
  IconTrophy,
  IconType,
} from "@/components/icons";

/** One step in the interview pipeline. */
interface Stage {
  icon: IconType;
  tag: string;
  title: string;
  desc: string;
  tint: string;
}

// The real NextPrep pipeline, in the order a candidate experiences it.
const STAGES: Stage[] = [
  {
    icon: IconDoc,
    tag: "Step 1",
    title: "Resume & JD analysis",
    desc: "Upload your resume (PDF). NextPrep parses it, scores its ATS-readiness, and — if you paste a job description — computes a match score. Everything after this is tailored to what it finds.",
    tint: "bg-cyan-400/10 text-cyan-300",
  },
  {
    icon: IconChat,
    tag: "Round 1",
    title: "HR round",
    desc: "Behavioural and motivational questions generated from your background. You answer in your own words; the AI panel assesses communication, clarity, and fit.",
    tint: "bg-brand-500/15 text-brand-300",
  },
  {
    icon: IconBrain,
    tag: "Round 2",
    title: "Technical round",
    desc: "Role-specific concept questions targeting the exact skills on your resume and in the job description — no generic quiz.",
    tint: "bg-indigo-500/15 text-indigo-300",
  },
  {
    icon: IconCode,
    tag: "Round 3",
    title: "Coding round",
    desc: "Solve a problem in an in-browser editor (Python, Java, C++ or JavaScript). Your solution is evaluated for correctness and time / space complexity — not just whether it runs.",
    tint: "bg-accent-500/15 text-accent-400",
  },
  {
    icon: IconTrophy,
    tag: "Result",
    title: "Instant feedback report",
    desc: "An overall score plus per-round scores (HR, Technical, Coding, Communication), with concrete strengths, weaknesses, and recommendations — scored honestly, like a real panel.",
    tint: "bg-emerald-400/10 text-emerald-300",
  },
  {
    icon: IconRocket,
    tag: "Next",
    title: "4-week learning roadmap",
    desc: "A personalised study plan with weekly focus areas, topics, and resources chosen to close the exact gaps the interview exposed.",
    tint: "bg-brand-500/15 text-brand-300",
  },
  {
    icon: IconChart,
    tag: "Over time",
    title: "Progress analytics",
    desc: "Every completed interview feeds a score trend and a skill radar, so you can watch yourself improve across attempts.",
    tint: "bg-cyan-400/10 text-cyan-300",
  },
];

/**
 * Full-screen modal that walks the candidate through the whole interview
 * process. Reusable — drop it anywhere and drive `open`/`onClose` from state.
 *
 * UX: closes on backdrop click, the X button, or Escape; locks body scroll
 * while open; content scrolls inside the panel on short viewports. Stages
 * reveal with a stagger. Respects reduced motion via Framer's own handling.
 */
export function ProcessModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  // Close on Escape + lock background scroll while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-void-950/80 backdrop-blur-md"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="How NextPrep works"
            className="hud-corners scanlines card relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden !p-0"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300/80">
                  // How it works
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">
                  Your <span className="text-gradient neon-text">interview</span>, end to end
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Three rounds, AI-scored, with a plan to improve — here's the full flow.
                </p>
              </div>
              <button
                onClick={onClose}
                className="btn-ghost shrink-0 !px-2.5"
                aria-label="Close"
              >
                <IconClose width={18} height={18} />
              </button>
            </div>

            {/* Stages — scrollable timeline */}
            <div className="relative overflow-y-auto p-6">
              {/* vertical connector */}
              <div className="absolute bottom-8 left-[38px] top-8 w-px bg-gradient-to-b from-cyan-400/50 via-brand-500/40 to-accent-500/40" />
              <ol className="space-y-5">
                {STAGES.map((s, i) => (
                  <motion.li
                    key={s.title}
                    className="relative flex gap-4"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span
                      className={`z-10 grid h-11 w-11 shrink-0 place-items-center rounded-xl ${s.tint} ring-4 ring-void-900`}
                    >
                      <s.icon width={20} height={20} />
                    </span>
                    <div className="pt-0.5">
                      <div className="flex items-center gap-2">
                        <span className="chip !py-0.5 !text-[10px]">{s.tag}</span>
                        <h3 className="font-display text-base font-bold tracking-tight">
                          {s.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{s.desc}</p>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </div>

            {/* Footer */}
            <div className="border-t border-white/10 p-4 text-center">
              <button onClick={onClose} className="btn-primary px-6">
                Got it — let's go
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
