import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ButtonHTMLAttributes, PointerEvent } from "react";

/**
 * Magnetic button: the element (and its label) is gently pulled toward the
 * cursor while hovered, snapping back on leave. A classic premium micro-
 * interaction (Awwwards staple). Springs give it physical weight.
 *
 * It's a real <button> — all native props (onClick, disabled, type…) pass
 * through, so it drops into existing forms/handlers with zero logic changes.
 */
export function MagneticButton({
  children,
  className = "",
  strength = 0.4,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { strength?: number }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 15 });
  const sy = useSpring(y, { stiffness: 260, damping: 15 });

  function onMove(e: PointerEvent<HTMLButtonElement>) {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  }
  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.button
      {...(props as any)}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x: sx, y: sy }}
      className={className}
    >
      {children}
    </motion.button>
  );
}
