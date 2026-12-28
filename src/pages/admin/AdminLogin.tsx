import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { isAuthenticated, login, verifyPassword } from "../../utils/auth";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const configured = Boolean((import.meta.env.VITE_ADMIN_PASSWORD_HASH ?? "").trim());

  useEffect(() => {
    if (isAuthenticated()) navigate("/admin/dashboard", { replace: true });
  }, [navigate]);

  // Keep /admin out of search results and give it its own title (restores on unmount)
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Admin Panel | Montaherul Islam";
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    const previous = meta.content;
    meta.content = "noindex, nofollow";
    return () => {
      document.title = previousTitle;
      if (created) meta.remove();
      else meta.content = previous;
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const ok = await verifyPassword(password);
      if (ok) {
        login();
        navigate("/admin/dashboard", { replace: true });
        return;
      }
      setError(configured ? "Incorrect password. Try again." : "Admin hash is not configured — set VITE_ADMIN_PASSWORD_HASH in .env (see .env.example).");
      setPassword("");
    } catch {
      setError("Could not verify the password in this browser (Web Crypto unavailable).");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-obsidian px-4">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="absolute -top-32 left-1/3 h-80 w-80 rounded-full bg-accent/10 blur-[120px]" aria-hidden="true" />
      <div className="absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-violet-accent/15 blur-[120px]" aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="glass-strong relative w-full max-w-md rounded-3xl p-8 shadow-[0_0_60px_rgba(0,229,255,0.12)]"
      >
        <a
          href="/"
          className="font-mono inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft size={13} /> Back to site
        </a>

        <div className="mt-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-accent/40 bg-accent/10 text-accent">
            <Lock size={19} />
          </span>
          <div>
            <h1 className="font-display text-xl font-bold text-ink">Admin Panel</h1>
            <p className="font-mono text-[11px] text-muted">MI_ terminal access · /admin</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="admin-password" className="font-mono mb-1.5 block text-[11px] tracking-wider text-muted uppercase">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoFocus
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className="glass w-full rounded-xl px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-muted/50 focus:border-accent/60 focus:shadow-[0_0_18px_rgba(0,229,255,0.2)]"
              aria-invalid={!!error}
            />
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 text-xs text-rose-300"
                role="alert"
              >
                {error}
              </motion.p>
            )}
          </div>
          <button
            type="submit"
            disabled={busy || password.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-violet-accent px-6 py-3 text-sm font-semibold text-[#050507] shadow-[0_0_24px_rgba(0,229,255,0.3)] transition-all hover:shadow-[0_0_36px_rgba(0,229,255,0.5)] disabled:opacity-60"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
            {busy ? "Verifying…" : "Enter Dashboard"}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-muted/70">
          Password is checked as a SHA-256 hash (Web Crypto) against{" "}
          <span className="font-mono text-muted">VITE_ADMIN_PASSWORD_HASH</span> — the plaintext is never stored.
          Your session lasts until this tab is closed.
        </p>
      </motion.div>
    </div>
  );
}
