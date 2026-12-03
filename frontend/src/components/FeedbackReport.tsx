import { ScoreRing } from "@/components/ScoreRing";
import { IconRocket, IconTarget, IconTrophy, IconType } from "@/components/icons";
import { Feedback, RoadmapWeek } from "@/types/interview";

function List({
  title,
  items,
  tone,
  icon: Icon,
}: {
  title: string;
  items?: string[];
  tone: string;
  icon: IconType;
}) {
  return (
    <div className="card h-full">
      <h4 className={`mb-3 flex items-center gap-2 text-sm font-semibold ${tone}`}>
        <Icon width={16} height={16} />
        {title}
      </h4>
      {items && items.length > 0 ? (
        <ul className="space-y-2 text-sm text-slate-300">
          {items.map((it, i) => (
            <li key={i} className="flex gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${tone.replace("text", "bg")}`} />
              <span>{it}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">—</p>
      )}
    </div>
  );
}

function Roadmap({ weeks }: { weeks: RoadmapWeek[] }) {
  if (!weeks || weeks.length === 0) return null;
  return (
    <div className="card">
      <h3 className="mb-5 flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide">
        <IconRocket width={20} height={20} className="text-cyan-300" />
        Your 4-Week Learning Roadmap
      </h3>
      <div className="relative space-y-5 pl-2">
        {/* vertical connector line */}
        <div className="absolute bottom-2 left-[22px] top-2 w-px bg-gradient-to-b from-brand-500 via-brand-500/40 to-accent-500/40" />
        {weeks.map((w) => (
          <div key={w.week} className="relative flex gap-4">
            <div className="z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-sm font-bold text-white shadow-glow-sm">
              W{w.week}
            </div>
            <div className="flex-1 pb-1">
              <p className="font-semibold">{w.focus}</p>
              {w.topics?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {w.topics.map((t, i) => (
                    <span key={i} className="chip !py-0.5 !text-[11px]">
                      {t}
                    </span>
                  ))}
                </div>
              )}
              {w.resources?.length > 0 && (
                <p className="mt-2 text-xs text-slate-500">Resources: {w.resources.join(" · ")}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FeedbackReport({
  feedback,
  role,
  roadmap = [],
}: {
  feedback: Feedback;
  role: string;
  roadmap?: RoadmapWeek[];
}) {
  return (
    <div className="stagger space-y-6">
      {/* Hero score card */}
      <div className="hud-corners scanlines card overflow-hidden">
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
          <IconTrophy width={14} height={14} /> Interview Report
        </div>
        <div className="grid items-center gap-6 md:grid-cols-[auto,1fr]">
          <ScoreRing score={feedback.overall_score} label="Overall" size={128} stroke={11} />
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">{role}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{feedback.summary}</p>
          </div>
        </div>
        <div className="divider my-6" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <ScoreRing score={feedback.hr_score} label="HR" size={80} stroke={7} />
          <ScoreRing score={feedback.technical_score} label="Technical" size={80} stroke={7} />
          <ScoreRing score={feedback.coding_score} label="Coding" size={80} stroke={7} />
          <ScoreRing score={feedback.communication_score} label="Comms" size={80} stroke={7} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <List title="Strengths" items={feedback.details?.strengths} tone="text-emerald-400" icon={IconTrophy} />
        <List title="Weaknesses" items={feedback.details?.weaknesses} tone="text-amber-400" icon={IconTarget} />
        <List title="Recommendations" items={feedback.details?.recommendations} tone="text-brand-300" icon={IconRocket} />
      </div>

      <Roadmap weeks={roadmap} />
    </div>
  );
}
