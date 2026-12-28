import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X, Flag, Globe } from "lucide-react";
import { FiGithub } from "react-icons/fi";
import SpotCard from "./SpotCard";
import SectionHeading from "./SectionHeading";
import type { Project, ProjectCategory } from "../types/portfolio";
import { usePortfolio } from "../context/PortfolioContext";

const FILTERS: ("All" | ProjectCategory)[] = ["All", "Web Apps", "AI & Data", "Front End"];

function accentText(p: Project) {
  return p.accent === "cyan" ? "text-accent" : "text-violet-300";
}
function accentBorder(p: Project) {
  return p.accent === "cyan" ? "border-accent/40 bg-accent/10 text-accent" : "border-violet-accent/40 bg-violet-accent/15 text-violet-200";
}

function DrawerField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="font-mono text-[11px] tracking-[0.25em] text-accent uppercase">{label}</h4>
      <div className="mt-2 text-sm leading-relaxed text-slate-300">{children}</div>
    </div>
  );
}

export default function Projects() {
  const { data } = usePortfolio();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [selected, setSelected] = useState<Project | null>(null);

  const visible = useMemo(
    () => (filter === "All" ? data.projects : data.projects.filter((p) => p.category === filter)),
    [filter, data.projects],
  );

  useEffect(() => {
    document.body.style.overflow = selected ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section id="projects" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-28 sm:px-8">
      <div
        className="absolute top-1/3 -left-32 h-96 w-96 rounded-full bg-accent/8 blur-[130px]"
        aria-hidden="true"
      />
      <div className="relative">
        <SectionHeading
          index="02"
          eyebrow="Projects Showcase"
          title="Systems I’ve designed & shipped."
          description="Filter by category, then click any card to open the full case study — the problem, the architecture, and my role in it."
        />

        <div className="mb-10 flex flex-wrap gap-2.5" role="tablist" aria-label="Project category filters">
          {FILTERS.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`font-mono rounded-full px-5 py-2.5 text-xs tracking-wide transition-all ${
                filter === f
                  ? "bg-gradient-to-r from-accent to-violet-accent font-bold text-[#050507] shadow-[0_0_22px_rgba(0,229,255,0.35)]"
                  : "glass text-muted hover:border-accent/40 hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((p) => (
              <motion.button
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setSelected(p)}
                className="group text-left"
                aria-label={`Open ${p.title} case study`}
              >
                <SpotCard className="flex h-full flex-col p-6 transition-transform duration-300 group-hover:-translate-y-1">
                  <div className="flex items-start justify-between gap-3">
                    <span className={`font-mono inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] tracking-wider uppercase ${accentBorder(p)}`}>
                      {p.flagship && <Flag size={10} />}
                      {p.kind}
                    </span>
                    <ArrowUpRight
                      size={18}
                      className={`shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${accentText(p)}`}
                    />
                  </div>
                  <h3 className="font-display mt-5 text-xl font-bold text-ink">{p.title}</h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{p.summary}</p>
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl}
                      alt={`${p.title} preview`}
                      loading="lazy"
                      className="mt-4 h-36 w-full rounded-2xl border border-white/10 object-cover"
                    />
                  )}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {p.stack.map((s) => (
                      <span key={s} className="font-mono rounded-md border border-white/10 bg-white/4 px-2 py-1 text-[10px] text-slate-300">
                        {s}
                      </span>
                    ))}
                  </div>
                  <p className={`font-mono mt-5 text-[11px] tracking-wider ${accentText(p)}`}>
                    VIEW CASE STUDY →
                  </p>
                </SpotCard>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* -------- case study drawer -------- */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm"
              onClick={() => setSelected(null)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 220, damping: 30 }}
              className="glass-strong fixed inset-y-0 right-0 z-[75] flex w-full max-w-xl flex-col overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-label={`${selected.title} case study`}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#050507]/80 px-6 py-4 backdrop-blur-xl">
                <span className={`font-mono inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] tracking-wider uppercase ${accentBorder(selected)}`}>
                  {selected.flagship && <Flag size={10} />}
                  {selected.kind}
                </span>
                <button
                  onClick={() => setSelected(null)}
                  className="glass flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:text-ink"
                  aria-label="Close case study"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="px-6 py-7 sm:px-8">
                <h3 className="font-display text-3xl font-bold text-ink sm:text-4xl">{selected.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{selected.summary}</p>

                <div className="mt-8 space-y-7">
                  <DrawerField label="The Problem">{selected.problem}</DrawerField>
                  <DrawerField label="Architecture & My Role">
                    <p>{selected.architecture}</p>
                    <p className="mt-2 text-slate-200">{selected.role}</p>
                  </DrawerField>
                  <DrawerField label="Tech Stack">
                    <div className="flex flex-wrap gap-1.5">
                      {selected.stack.map((s) => (
                        <span key={s} className="font-mono rounded-md border border-accent/25 bg-accent/8 px-2.5 py-1 text-[11px] text-accent">
                          {s}
                        </span>
                      ))}
                    </div>
                  </DrawerField>
                  <DrawerField label="Key Features">
                    <ul className="space-y-2">
                      {selected.features.map((f) => (
                        <li key={f} className="flex gap-2.5">
                          <span className={selected.accent === "cyan" ? "text-accent" : "text-violet-300"}>▸</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </DrawerField>
                </div>

                <div className="mt-10 flex flex-wrap gap-3 pb-4">
                  <a
                    href={selected.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-violet-accent px-6 py-3 text-sm font-semibold text-[#050507] transition-transform hover:scale-[1.03]"
                  >
                    <FiGithub size={16} /> View on GitHub
                  </a>
                  <a
                    href={selected.liveUrl || data.contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm text-ink transition-colors hover:border-accent/50"
                  >
                    <Globe size={16} className="text-accent" /> Live Site
                  </a>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
