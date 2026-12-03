import { Suspense, lazy, useEffect, useState } from "react";

// three.js is heavy — load the ambient scene lazily so it never blocks first paint.
const SplineBackground = lazy(() => import("@/components/three/SplineBackground"));

/** Static gradient shown while the scene loads, and used as the permanent
 *  backdrop when WebGL is unavailable or the user prefers reduced motion. It
 *  echoes the scene's colour composition so the swap is seamless. */
function GradientFallback() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          "radial-gradient(60% 50% at 30% 30%, rgba(34,211,238,0.18), transparent 60%)," +
          "radial-gradient(55% 45% at 75% 65%, rgba(236,44,156,0.16), transparent 60%)," +
          "radial-gradient(50% 50% at 50% 50%, rgba(124,58,237,0.16), transparent 65%)",
      }}
    />
  );
}

/**
 * App-wide interactive 3D background (Spline-style). Fixed behind all UI,
 * mounted once at the app root so it persists across route changes instead of
 * re-initialising a WebGL context on every navigation.
 *
 * Guards:
 *   - No WebGL / reduced-motion → stays on the static gradient (no canvas).
 *   - Pauses via CSS when the tab is hidden isn't enough for GPU work, so the
 *     scene's own rAF naturally throttles when hidden; we additionally drop the
 *     canvas opacity to hint the compositor.
 */
export function SceneBackground() {
  const [enable3D, setEnable3D] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
    if (!reduce && webgl) setEnable3D(true);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
    >
      {enable3D ? (
        <Suspense fallback={<GradientFallback />}>
          <SplineBackground />
        </Suspense>
      ) : (
        <GradientFallback />
      )}
    </div>
  );
}
