import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { PointerEvent, ReactNode } from "react";

/**
 * Holographic tilt card. Tracks the pointer over the surface and:
 *   - rotates the card in 3D toward the cursor (springed for weight)
 *   - moves a specular highlight ("holo" sheen) to follow the pointer
 *
 * Built on Framer Motion motion values so pointer moves update the DOM
 * directly without React re-renders. Falls back to a plain div when the user
 * prefers reduced motion. `className` styles the card surface (e.g. `card-hover`).
 */
export function TiltCard({
  children,
  className = "",
  max = 8,
  glare = true,
}: {
  children: ReactNode;
  className?: string;
  /** max rotation in degrees */
  max?: number;
  glare?: boolean;
}) {
  const reduce = useReducedMotion();

  // normalized pointer position within the card (-0.5 … 0.5)
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const rotX = useSpring(0, { stiffness: 220, damping: 18 });
  const rotY = useSpring(0, { stiffness: 220, damping: 18 });

  // highlight position in %
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glareBg = useMotionTemplate`radial-gradient(220px circle at ${gx}% ${gy}%, rgba(125,249,255,0.18), transparent 60%)`;

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    px.set(nx);
    py.set(ny);
    rotY.set(nx * max * 2);
    rotX.set(-ny * max * 2);
    gx.set((nx + 0.5) * 100);
    gy.set((ny + 0.5) * 100);
  }

  function onLeave() {
    rotX.set(0);
    rotY.set(0);
    gx.set(50);
    gy.set(50);
  }

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        rotateX: rotX,
        rotateY: rotY,
        transformStyle: "preserve-3d",
        transformPerspective: 900,
      }}
      className={`relative ${className}`}
    >
      {children}
      {glare && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{ background: glareBg }}
        />
      )}
    </motion.div>
  );
}
