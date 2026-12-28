import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Briefcase,
  Check,
  Code2,
  Download,
  ExternalLink,
  IdCard,
  LayoutGrid,
  LogOut,
  Mail,
  RotateCcw,
  Upload,
  User,
} from "lucide-react";
import { usePortfolio } from "../../context/PortfolioContext";
import { logout } from "../../utils/auth";
import HeroEditor from "../../components/admin/HeroEditor";
import AboutEditor from "../../components/admin/AboutEditor";
import ProjectsEditor from "../../components/admin/ProjectsEditor";
import ExperienceEditor from "../../components/admin/ExperienceEditor";
import CertificatesEditor from "../../components/admin/CertificatesEditor";
import SkillsEditor from "../../components/admin/SkillsEditor";
import ContactEditor from "../../components/admin/ContactEditor";
import { ConfirmModal } from "../../components/admin/fields";

type SectionId = "hero" | "about" | "projects" | "experience" | "certificates" | "skills" | "contact";

const SECTIONS: { id: SectionId; label: string; icon: typeof User }[] = [
  { id: "hero", label: "Hero & Identity", icon: User },
  { id: "about", label: "About & Stats", icon: IdCard },
  { id: "projects", label: "Projects", icon: LayoutGrid },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "contact", label: "Contact & Appearance", icon: Mail },
];

function timeString(d: Date | null) {
  if (!d) return null;
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function AdminDashboard() {
  const { data, exportData, importData, resetToDefault, lastSavedAt, isModified } = usePortfolio();
  const navigate = useNavigate();
  const [section, setSection] = useState<SectionId>("hero");
  const [resetOpen, setResetOpen] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Keep /admin out of search results (restores homepage title/robots on unmount)
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Admin Dashboard | Montaherul Islam";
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

  function onLogout() {
    logout();
    navigate("/admin", { replace: true });
  }

  async function onImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      importData(JSON.parse(text));
      setNotice({ ok: true, text: `Imported ${file.name} — content updated and saved locally.` });
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "Import failed: invalid JSON file." });
    }
    window.setTimeout(() => setNotice(null), 6000);
  }

  const savedTime = timeString(lastSavedAt);

  return (
    <div className="min-h-screen bg-obsidian">
      <div className="bg-grid pointer-events-none fixed inset-0" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <div className="relative mx-auto max-w-[90rem] px-4 py-5 sm:px-6">
        {/* ---------- top bar ---------- */}
        <header className="glass-strong sticky top-3 z-40 flex flex-wrap items-center gap-3 rounded-3xl px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold text-ink">
              MI<span className="text-accent">.</span>
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-ink">Admin Dashboard</p>
              <p className="font-mono hidden text-[10px] text-muted sm:block">portfolio_data_v1 · localStorage CMS</p>
            </div>
          </div>

          <span
            className={`font-mono inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] ${
              isModified
                ? "border-live/40 bg-live/10 text-emerald-300"
                : "border-white/10 bg-white/5 text-muted"
            }`}
            title={isModified ? "Edits saved to this browser automatically" : "Showing the default seed content"}
            role="status"
          >
            <Check size={12} />
            {isModified ? `Saved locally${savedTime ? ` · ${savedTime}` : ""}` : "Default content · no edits yet"}
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="glass font-mono inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs text-accent transition-colors hover:border-accent/50"
            >
              Preview Live Site <ExternalLink size={13} />
            </a>
            <button
              onClick={exportData}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-violet-accent px-4 py-2 text-xs font-semibold text-[#050507] transition-transform hover:scale-[1.03]"
            >
              <Download size={13} /> Export JSON
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs text-slate-200 transition-colors hover:border-accent/50"
            >
              <Upload size={13} /> Import JSON
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImportFile} />
            <button
              onClick={() => setResetOpen(true)}
              className="glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs text-rose-300 transition-colors hover:border-rose-400/50"
            >
              <RotateCcw size={13} /> Reset to Default
            </button>
            <button
              onClick={onLogout}
              className="glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs text-slate-200 transition-colors hover:border-white/30"
            >
              <LogOut size={13} /> Logout
            </button>
          </div>
        </header>

        {notice && (
          <div
            role="status"
            className={`font-mono mt-3 rounded-2xl border px-4 py-3 text-xs ${
              notice.ok ? "border-live/40 bg-live/10 text-emerald-200" : "border-rose-400/40 bg-rose-500/10 text-rose-200"
            }`}
          >
            {notice.text}
            {notice.ok && (
              <span className="text-muted">
                {" "}
                To publish for all visitors, replace <span className="text-accent">src/data/portfolio.json</span> with the exported file and redeploy.
              </span>
            )}
          </div>
        )}

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[230px_1fr]">
          {/* ---------- sidebar ---------- */}
          <nav className="glass flex gap-1 overflow-x-auto rounded-3xl p-2 lg:sticky lg:top-24 lg:flex-col" aria-label="Dashboard sections">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const active = section === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left text-sm transition-all lg:w-full ${
                    active
                      ? "bg-gradient-to-r from-accent/20 to-violet-accent/20 font-semibold text-ink ring-1 ring-accent/40"
                      : "text-muted hover:bg-white/5 hover:text-ink"
                  }`}
                >
                  <Icon size={16} className={active ? "text-accent" : ""} />
                  {s.label}
                </button>
              );
            })}
            <div className="font-mono mt-2 hidden border-t border-white/8 px-4 pt-4 text-[10px] leading-relaxed text-muted/70 lg:block">
              Edits save instantly to this browser.
              Export{" "}
              <span className="text-accent">portfolio.json</span> to publish them for every visitor.
            </div>
          </nav>

          {/* ---------- editor ---------- */}
          <main className="min-w-0">
            <div className="mb-4 flex items-center gap-3 px-1">
              <h2 className="font-display text-2xl font-bold text-ink">{SECTIONS.find((s) => s.id === section)?.label}</h2>
              <span className="font-mono hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] text-muted sm:inline">
                {data.projects.length} projects · {data.skills.reduce((n, c) => n + c.skills.length, 0)} skills
              </span>
            </div>

            {section === "hero" && <HeroEditor />}
            {section === "about" && <AboutEditor />}
            {section === "projects" && <ProjectsEditor />}
            {section === "experience" && <ExperienceEditor />}
            {section === "certificates" && <CertificatesEditor />}
            {section === "skills" && <SkillsEditor />}
            {section === "contact" && <ContactEditor />}
          </main>
        </div>
      </div>

      <ConfirmModal
        open={resetOpen}
        title="Reset to default content?"
        message="All local edits will be discarded and the original seed data (src/data/portfolio.json) restored. This cannot be undone — export your JSON first if you want a backup."
        confirmLabel="Reset everything"
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetToDefault();
          setResetOpen(false);
          setNotice({ ok: true, text: "Content reset to the default seed data." });
          window.setTimeout(() => setNotice(null), 4000);
        }}
      />
    </div>
  );
}
