import { useQuery } from "@tanstack/react-query";

import {
  IconBolt,
  IconChart,
  IconCheck,
  IconTarget,
  IconTrophy,
  IconType,
} from "@/components/icons";
import { TiltCard } from "@/components/motion/TiltCard";
import { api } from "@/lib/api";
import { Analytics } from "@/types/interview";

function SkillRadar({ skills }: { skills: Analytics["skill_averages"] }) {
  const axes = [
    { label: "HR", value: skills.hr },
    { label: "Technical", value: skills.technical },
    { label: "Coding", value: skills.coding },
    { label: "Comms", value: skills.communication },
  ];
  const size = 210;
  const c = size / 2;
  const r = 74;
  const point = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
    const dist = (value / 100) * r;
    return [c + dist * Math.cos(angle), c + dist * Math.sin(angle)];
  };
  const polygon = axes.map((a, i) => point(i, a.value).join(",")).join(" ");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-52 w-52">
      <defs>
        <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(139,92,246,0.55)" />
          <stop offset="100%" stopColor="rgba(236,72,153,0.25)" />
        </radialGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon
          key={f}
          points={axes.map((_, i) => point(i, f * 100).join(",")).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
        />
      ))}
      {axes.map((_, i) => {
        const [x, y] = point(i, 100);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="rgba(255,255,255,0.07)" />;
      })}
      <polygon points={polygon} fill="url(#radarFill)" stroke="#a78bfa" strokeWidth={2} />
      {axes.map((a, i) => {
        const [x, y] = point(i, 122);
        return (
          <g key={a.label}>
            {(() => {
              const [px, py] = point(i, a.value);
              return <circle cx={px} cy={py} r={3} fill="#f472b6" />;
            })()}
            <text x={x} y={y} fill="#94a3b8" fontSize={10} textAnchor="middle" dominantBaseline="middle">
              {a.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function TrendChart({ trend }: { trend: Analytics["trend"] }) {
  if (trend.length === 0) {
    return <p className="text-sm text-slate-500">Complete an interview to see your trend.</p>;
  }
  const w = 340;
  const h = 170;
  const pad = 26;
  const barW = Math.min(44, (w - pad * 2) / trend.length - 10);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7df9ff" />
          <stop offset="55%" stopColor="#9a72ff" />
          <stop offset="100%" stopColor="#ec2c9c" />
        </linearGradient>
      </defs>
      {[25, 50, 75, 100].map((g) => {
        const y = h - pad - (g / 100) * (h - pad * 2);
        return <line key={g} x1={pad} y1={y} x2={w - pad} y2={y} stroke="rgba(255,255,255,0.05)" />;
      })}
      {trend.map((t, i) => {
        const x = pad + i * ((w - pad * 2) / trend.length) + 6;
        const barH = (t.overall_score / 100) * (h - pad * 2);
        return (
          <g key={t.interview_id}>
            <rect x={x} y={h - pad - barH} width={barW} height={barH} rx={4} fill="url(#barGrad)" />
            <text x={x + barW / 2} y={h - pad - barH - 5} fill="#cbd5e1" fontSize={10} textAnchor="middle">
              {t.overall_score}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: IconType;
  label: string;
  value: number | string;
  tint: string;
}) {
  return (
    <TiltCard className="card-hover flex items-center gap-3 !p-4" max={10}>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tint}`}>
        <Icon width={20} height={20} />
      </span>
      <div>
        <div className="font-display text-2xl font-bold tabular-nums">{value}</div>
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</div>
      </div>
    </TiltCard>
  );
}

export function AnalyticsPanel() {
  const { data, isLoading } = useQuery<Analytics>({
    queryKey: ["analytics"],
    queryFn: async () => (await api.get("/analytics")).data,
  });

  if (isLoading || !data || data.completed_interviews === 0) return null;

  return (
    <div className="stagger space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={IconBolt} label="Interviews" value={data.total_interviews} tint="bg-brand-500/15 text-brand-300" />
        <Stat icon={IconCheck} label="Completed" value={data.completed_interviews} tint="bg-emerald-500/15 text-emerald-300" />
        <Stat icon={IconTarget} label="Avg Score" value={data.average_overall} tint="bg-indigo-500/15 text-indigo-300" />
        <Stat icon={IconTrophy} label="Best" value={data.best_overall} tint="bg-accent-500/15 text-accent-400" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card" style={{ ["--i" as string]: 4 }}>
          <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide">
            <IconChart width={16} height={16} className="text-cyan-300" />
            Score Trend
          </h3>
          <TrendChart trend={data.trend} />
        </div>
        <div className="card" style={{ ["--i" as string]: 5 }}>
          <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide">
            <IconTarget width={16} height={16} className="text-accent-400" />
            Skill Radar
          </h3>
          <SkillRadar skills={data.skill_averages} />
        </div>
      </div>

      {data.focus_areas.length > 0 && (
        <div className="card">
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide">Focus Areas</h3>
          <div className="flex flex-wrap gap-2">
            {data.focus_areas.map((f, i) => (
              <span
                key={i}
                className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-sm text-amber-200"
              >
                {f}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
