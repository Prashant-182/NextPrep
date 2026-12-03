import { useEffect, useRef } from "react";

/**
 * Floating glow particles on a single <canvas>. Chosen over per-particle DOM
 * nodes (and over Three.js here) because one canvas + one rAF loop is the
 * cheapest way to animate dozens of soft sprites at 60fps.
 *
 * Performance guards:
 *   - Particle count scales with viewport area (capped), so phones do less work.
 *   - devicePixelRatio capped at 2 to avoid 4x fill on hi-dpi screens.
 *   - Loop pauses when the tab is hidden and honours prefers-reduced-motion.
 */
export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Neon palette — cyan, purple, pink, electric blue
    const COLORS = ["34,211,238", "124,58,237", "236,44,156", "77,124,255"];

    let width = 0;
    let height = 0;
    let dpr = 1;
    type P = {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      a: number; // base alpha
      tw: number; // twinkle phase
      c: string;
    };
    let particles: P[] = [];

    function seed() {
      // ~1 particle per 14k px², capped for perf on large screens
      const count = Math.min(90, Math.floor((width * height) / 14000));
      particles = Array.from({ length: count }, () => {
        const r = Math.random() * 2.2 + 0.6;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -(Math.random() * 0.28 + 0.05), // drift gently upward
          a: Math.random() * 0.5 + 0.2,
          tw: Math.random() * Math.PI * 2,
          c: COLORS[(Math.random() * COLORS.length) | 0],
        };
      });
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      // Measure the canvas's own rendered box (it fills its parent via
      // h-full/w-full), falling back to the viewport. Using the element's
      // client size — not just window.innerWidth — lets a ResizeObserver
      // heal the size whenever layout becomes available (e.g. the tab/pane
      // starts compositing), instead of latching a stale 0 from mount time.
      const rect = canvas!.getBoundingClientRect();
      width = Math.round(rect.width) || window.innerWidth;
      height = Math.round(rect.height) || window.innerHeight;
      if (width === 0 || height === 0) return; // nothing to draw yet; RO will retry
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      // Let CSS (h-full/w-full) own the display size — don't pin inline px,
      // which could otherwise latch a 0 and prevent recovery.
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, width, height);
      ctx!.globalCompositeOperation = "lighter"; // additive = neon bloom
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        // wrap around edges
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        else if (p.x > width + 10) p.x = -10;

        const twinkle = 0.6 + 0.4 * Math.sin(t * 0.001 + p.tw);
        const alpha = p.a * twinkle;
        const glow = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        glow.addColorStop(0, `rgba(${p.c},${alpha})`);
        glow.addColorStop(1, `rgba(${p.c},0)`);
        ctx!.fillStyle = glow;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalCompositeOperation = "source-over";
    }

    let raf = 0;
    function loop(t: number) {
      draw(t);
      raf = requestAnimationFrame(loop);
    }

    resize();
    if (reduce) {
      draw(0); // render one static frame, no animation
    } else {
      raf = requestAnimationFrame(loop);
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) {
        resize(); // re-fit in case layout changed while hidden
        raf = requestAnimationFrame(loop);
      }
    };

    // A ResizeObserver on the canvas heals sizing whenever its box changes —
    // including the first time the page actually gets laid out / composited,
    // which a one-shot mount-time measure can miss.
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full opacity-70"
      aria-hidden="true"
    />
  );
}
