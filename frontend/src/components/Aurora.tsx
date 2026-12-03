import { ParticleField } from "@/components/ParticleField";

/**
 * Atmosphere overlay that sits *above* the app-wide 3D scene (SceneBackground,
 * at -z-20) but below the UI. With the glossy 3D forms now carrying the main
 * visual weight, Aurora's job is finishing + readability: a light particle
 * sparkle, a faint TRON grid floor for cyberpunk cohesion, and grain + vignette
 * that keep foreground text legible over the moving scene.
 *
 * All motion is CSS/GPU-driven and disabled under prefers-reduced-motion.
 */
export function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      {/* Two soft colour pools to tie the scene into our palette (low opacity so
          the 3D reads through) */}
      <div
        className="aurora-blob left-[-10%] top-[-14%] h-[42rem] w-[42rem] animate-drift opacity-30"
        style={{ background: "radial-gradient(circle, #7c3aed, transparent 66%)" }}
      />
      <div
        className="aurora-blob right-[-12%] bottom-[-10%] h-[38rem] w-[38rem] animate-drift2 opacity-30"
        style={{ background: "radial-gradient(circle, #22d3ee, transparent 66%)" }}
      />

      {/* Floating glow particles (canvas) */}
      <ParticleField />

      {/* Faint perspective grid floor — receding TRON plane, kept subtle */}
      <div
        className="absolute inset-x-0 bottom-0 h-[48vh] [perspective:340px]"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="grid-floor absolute inset-0 origin-bottom animate-grid-move opacity-20"
          style={{
            transform: "rotateX(74deg)",
            maskImage: "linear-gradient(to top, black 6%, transparent 80%)",
            WebkitMaskImage: "linear-gradient(to top, black 6%, transparent 80%)",
          }}
        />
      </div>

      {/* Vignette — focuses the centre and keeps text readable over the 3D */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(135% 135% at 50% 0%, transparent 32%, rgba(3,4,12,0.72) 100%)",
        }}
      />
      {/* Film grain */}
      <div className="noise absolute inset-0 opacity-[0.05]" />
    </div>
  );
}
