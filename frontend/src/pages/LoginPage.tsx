import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AuthShell } from "@/components/AuthShell";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { IconArrowRight, IconSparkles } from "@/components/icons";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

type Mode = "login" | "register";

export function LoginPage() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // Same payload shape for both; only the endpoint differs.
      const path = isRegister ? "/auth/register" : "/auth/login";
      const { data } = await api.post(path, { username, password });
      setAuth(data.access_token, data.user);
      navigate("/");
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : detail?.[0]?.msg ?? "Something went wrong. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
  }

  return (
    <AuthShell>
      <div className="hud-corners scanlines card w-full max-w-sm overflow-hidden">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-400 via-brand-500 to-accent-500 text-white shadow-glow-sm">
            <span className="absolute inset-0 animate-holo bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <IconSparkles width={20} height={20} className="relative" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              {isRegister ? "Create account" : "Welcome back"}
            </h1>
            <p className="text-xs text-slate-400">
              {isRegister
                ? "Pick a unique username and a password."
                : "Log in with your username and password."}
            </p>
          </div>
        </div>

        {/* Login / Create-account segmented toggle */}
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-void-950/50 p-1">
          {(["login", "register"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-all ${
                mode === m
                  ? "bg-gradient-to-r from-cyan-500/80 to-brand-500/80 text-white shadow-glow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {m === "login" ? "Log in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label">Username</label>
            <input
              className="input"
              placeholder="e.g. karthik"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              autoComplete="username"
              required
            />
            {isRegister && (
              <p className="mt-1.5 text-xs text-slate-500">
                3–50 characters · letters, numbers, _ or -
              </p>
            )}
          </div>

          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              placeholder={isRegister ? "Create a password" : "Your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={isRegister ? 6 : undefined}
              required
            />
            {isRegister && (
              <p className="mt-1.5 text-xs text-slate-500">At least 6 characters.</p>
            )}
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <MagneticButton
            className="btn-primary w-full"
            strength={0.25}
            disabled={loading || !username.trim() || !password}
          >
            {loading
              ? isRegister
                ? "Creating account…"
                : "Signing in…"
              : isRegister
                ? "Create account"
                : "Log in"}
            {!loading && <IconArrowRight width={16} height={16} />}
          </MagneticButton>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          {isRegister ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="font-semibold text-cyan-300 hover:text-cyan-200"
              >
                Log in
              </button>
            </>
          ) : (
            <>
              New here?{" "}
              <button
                type="button"
                onClick={() => switchMode("register")}
                className="font-semibold text-cyan-300 hover:text-cyan-200"
              >
                Create an account
              </button>
            </>
          )}
        </p>
      </div>
    </AuthShell>
  );
}
