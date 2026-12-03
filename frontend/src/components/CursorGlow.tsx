import { useEffect, useRef } from "react";

/**
 * A soft neon light that trails the cursor, giving the whole UI a sense of
 * being lit by a moving source. Fixed + blended, pointer-events-none.
 *
 * Written with a direct ref + rAF-lerp instead of React state so pointer moves
 * never trigger re-renders. Disabled on touch / coarse pointers (no cursor) and
 * under prefers-reduced-motion.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    // target = latest pointer position; pos = eased follower
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { ...target };
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      el.style.opacity = "1";
    };
    const onLeave = () => {
      el.style.opacity = "0";
    };

    function tick() {
      // critically-damped-ish follow for a fluid trail
      pos.x += (target.x - pos.x) * 0.14;
      pos.y += (target.y - pos.y) * 0.14;
      el!.style.transform = `translate3d(${pos.x - 250}px, ${pos.y - 250}px, 0)`;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 h-[500px] w-[500px] rounded-full opacity-0 blur-[90px] transition-opacity duration-500"
      style={{
        background:
          "radial-gradient(circle, rgba(34,211,238,0.16), rgba(124,58,237,0.10) 45%, transparent 70%)",
        mixBlendMode: "screen",
      }}
    />
  );
}
