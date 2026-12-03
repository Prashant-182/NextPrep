import { motion } from "framer-motion";
import { ReactNode, useState } from "react";

import { Aurora } from "@/components/Aurora";
import { Logo } from "@/components/Logo";
import { ProcessModal } from "@/components/ProcessModal";
import { IconPlay } from "@/components/icons";

// Container/child variants drive a staggered cinematic entrance for the panel.
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

export function AuthShell({ children }: { children: ReactNode }) {
  // Drives the "How it works" interview-process modal (opened from either the
  // desktop hero button or the mobile trigger under the form).
  const [showProcess, setShowProcess] = useState(false);

  return (
    <div className="relative min-h-screen">
      <Aurora />
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-2">
        {/* Brand / value panel */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="hidden flex-col lg:flex lg:self-stretch lg:pt-[132px]"
        >
          {/* Logo + application name, side by side */}
          <motion.div variants={item} className="flex items-center gap-4">
            <Logo size={68} className="shrink-0 drop-shadow-[0_0_18px_rgba(34,211,238,0.35)]" />
            <h1 className="font-display text-6xl font-bold leading-none tracking-tight md:text-7xl">
              Next<span className="text-gradient neon-text">Prep</span>
            </h1>
          </motion.div>

          {/* Tagline — below the logo + name, with breathing space */}
          <motion.p
            variants={item}
            className="mt-7 font-display text-2xl font-semibold tracking-tight text-cyan-100/90 md:text-3xl"
          >
            AI-Powered Interview Preparation
          </motion.p>

          {/* Static help button (no magnetic / moving animation) → opens the
              interview-process walkthrough. `my-auto` re-centres it in the space
              below the top group, keeping it at its original (centred) place while
              the logo + name + tagline sit up top. */}
          <motion.div variants={item} className="my-auto">
            <button
              onClick={() => setShowProcess(true)}
              className="btn-ghost !text-cyan-200"
            >
              <IconPlay width={15} height={15} />
              How it works — see the rounds
            </button>
          </motion.div>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="flex flex-col items-center justify-center gap-4"
        >
          {children}
          {/* Mobile / tablet access to the process walkthrough (hero panel is
              hidden below lg). */}
          <button
            onClick={() => setShowProcess(true)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200 lg:hidden"
          >
            <IconPlay width={14} height={14} />
            How NextPrep works
          </button>
        </motion.div>
      </div>

      <ProcessModal open={showProcess} onClose={() => setShowProcess(false)} />
    </div>
  );
}
