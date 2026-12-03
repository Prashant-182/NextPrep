import { AnimatePresence, motion } from "framer-motion";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

import { Aurora } from "@/components/Aurora";
import { Logo } from "@/components/Logo";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { IconLogout, IconSparkles } from "@/components/icons";
import { useAuthStore } from "@/store/auth";

export function AppLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const initials = user?.username?.slice(0, 2).toUpperCase() ?? "?";

  return (
    <div className="min-h-screen">
      <Aurora />

      <header className="glass-nav sticky top-0 z-20">
        {/* animated neon hairline under the nav */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="group flex items-center gap-2.5">
            <Logo size={34} className="transition-transform duration-300 ease-expo group-hover:scale-105" />
            <span className="font-display text-xl font-bold tracking-tight">
              Next<span className="text-gradient neon-text">Prep</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link to="/interviews/new" className="hidden sm:inline-flex">
              <MagneticButton className="btn-primary" strength={0.35}>
                <IconSparkles width={16} height={16} />
                New Interview
              </MagneticButton>
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.05] py-1 pl-1 pr-3">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-accent-600 text-xs font-bold text-white shadow-glow-sm">
                {initials}
              </span>
              <span className="hidden text-sm font-semibold text-slate-300 md:inline">
                {user?.username}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="btn-ghost !px-2.5"
              aria-label="Log out"
              title="Log out"
            >
              <IconLogout width={16} height={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Only the page content cross-fades on navigation; nav + background persist. */}
      <main className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
