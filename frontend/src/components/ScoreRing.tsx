interface Props {
  score: number | null;
  label?: string;
  size?: number;
  stroke?: number;
}

/** Circular progress ring with a gradient stroke, color-graded by score. */
export function ScoreRing({ score, label, size = 92, stroke = 8 }: Props) {
  const value = Math.max(0, Math.min(100, score ?? 0));
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  const grade =
    value >= 75 ? "#34d399" : value >= 50 ? "#fbbf24" : score === null ? "#64748b" : "#fb7185";
  const gid = `ring-${label ?? "x"}-${size}`;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={grade} />
              <stop offset="100%" stopColor={value >= 75 ? "#22d3ee" : "#ec4899"} />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#${gid})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{
              transition: "stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1)",
              // Neon bloom on the progress arc, tinted to the grade colour
              filter: `drop-shadow(0 0 5px ${grade})`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="font-display text-xl font-bold tabular-nums"
            style={{ color: grade, textShadow: `0 0 12px ${grade}66` }}
          >
            {score === null ? "—" : value}
          </span>
        </div>
      </div>
      {label && (
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
      )}
    </div>
  );
}
