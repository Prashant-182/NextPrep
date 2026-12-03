import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import { IconCheck, IconDoc, IconSparkles, IconUpload } from "@/components/icons";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Reveal } from "@/components/motion/Reveal";
import { api } from "@/lib/api";

export function NewInterviewPage() {
  const navigate = useNavigate();
  const [resumeId, setResumeId] = useState<number | null>(null);
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [role, setRole] = useState("");
  const [jd, setJd] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadResume(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    setFileName(file.name);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post("/resumes", form);
      setResumeId(data.id);
      setAtsScore(data.ats_score ?? null);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Resume upload failed");
      setFileName(null);
    } finally {
      setUploading(false);
    }
  }

  async function startInterview(e: FormEvent) {
    e.preventDefault();
    if (!resumeId) return;
    setError(null);
    setBusy(true);
    try {
      const { data } = await api.post("/interviews", {
        role,
        resume_id: resumeId,
        job_description_text: jd || null,
      });
      navigate(`/interviews/${data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Could not start interview");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Reveal>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300/80">// New session</p>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">
            New <span className="text-gradient neon-text">Interview</span>
          </h1>
          <p className="text-sm text-slate-400">Two quick steps and you're in the hot seat.</p>
        </div>
      </Reveal>

      {/* Step 1: upload */}
      <Reveal delay={0.05}>
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-brand-500 text-xs font-bold text-white shadow-glow-sm">1</span>
          <h2 className="font-display text-sm font-bold uppercase tracking-wide">Upload your resume (PDF)</h2>
        </div>

        <label
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
            resumeId ? "border-emerald-400/40 bg-emerald-400/5" : "border-cyan-400/20 hover:border-cyan-400/50 hover:bg-cyan-400/[0.04]"
          }`}
        >
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            disabled={uploading}
            onChange={(e) => uploadResume(e.currentTarget.files?.[0])}
          />
          {uploading ? (
            <span className="text-sm text-slate-300">Analyzing your resume…</span>
          ) : resumeId ? (
            <>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300">
                <IconCheck width={22} height={22} />
              </span>
              <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-300">
                <IconDoc width={14} height={14} /> {fileName}
              </span>
              <span className="chip mt-1">ATS score: {atsScore ?? "N/A"}/100</span>
            </>
          ) : (
            <>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300 shadow-glow-cyan">
                <IconUpload width={22} height={22} />
              </span>
              <span className="text-sm font-medium text-slate-200">Click to upload a PDF</span>
              <span className="text-xs text-slate-500">Max 5 MB · analyzed instantly</span>
            </>
          )}
        </label>
      </div>
      </Reveal>

      {/* Step 2: configure */}
      <Reveal delay={0.1}>
      <form onSubmit={startInterview} className="card space-y-4">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-xs font-bold text-white shadow-glow-sm">2</span>
          <h2 className="font-display text-sm font-bold uppercase tracking-wide">Configure the interview</h2>
        </div>
        <div>
          <label className="label">Target role</label>
          <input
            className="input"
            placeholder="e.g. Backend Engineer Intern"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Job description (optional)</label>
          <textarea
            className="input min-h-28 resize-y"
            placeholder="Paste the JD to tailor questions & get a match score"
            value={jd}
            onChange={(e) => setJd(e.target.value)}
          />
        </div>
        {error && (
          <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        <MagneticButton className="btn-primary w-full" strength={0.25} disabled={busy || !resumeId}>
          <IconSparkles width={16} height={16} />
          {busy ? "Generating interview…" : "Start interview"}
        </MagneticButton>
      </form>
      </Reveal>
    </div>
  );
}
