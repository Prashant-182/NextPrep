import { useId } from "react";

/**
 * NextPrep brand mark — a rounded neon badge holding an "N" monogram with a
 * spark (the "AI" cue). Pure inline SVG, no animation, scales to any `size`.
 * Gradient ids are made unique per instance (useId) so multiple logos on one
 * page — e.g. navbar + hero — never collide.
 */
export function Logo({ size = 48, className = "" }: { size?: number; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const stroke = `nplogo-stroke-${uid}`;
  const badge = `nplogo-badge-${uid}`;
  const glow = `nplogo-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      role="img"
      aria-label="NextPrep logo"
    >
      <defs>
        <linearGradient id={stroke} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7df9ff" />
          <stop offset="0.5" stopColor="#9a72ff" />
          <stop offset="1" stopColor="#ff5cc8" />
        </linearGradient>
        <linearGradient id={badge} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0c1030" />
          <stop offset="1" stopColor="#050816" />
        </linearGradient>
        <radialGradient id={glow} cx="0.5" cy="0.38" r="0.65">
          <stop offset="0" stopColor="#7c3aed" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Badge + inner neon glow */}
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${badge})`} />
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${glow})`} />
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="13"
        fill="none"
        stroke={`url(#${stroke})`}
        strokeWidth="1.6"
      />

      {/* "N" monogram: left bar → diagonal → right bar */}
      <path
        d="M16 33 L16 16 L32 32 L32 15"
        stroke={`url(#${stroke})`}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Spark (AI cue) at the top-right node */}
      <path
        d="M35 8.4 L36.25 10.75 L38.6 12 L36.25 13.25 L35 15.6 L33.75 13.25 L31.4 12 L33.75 10.75 Z"
        fill="#7df9ff"
      />
    </svg>
  );
}
