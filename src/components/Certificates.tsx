import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, X, Expand } from "lucide-react";
import SpotCard from "./SpotCard";
import SectionHeading from "./SectionHeading";
import type { Certificate } from "../types/portfolio";
import { usePortfolio } from "../context/PortfolioContext";

export default function Certificates() {
  const { data } = usePortfolio();
  const [active, setActive] = useState<Certificate | null>(null);

  useEffect(() => {
    document.body.style.overflow = active ? "hidden" : "";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setActive(null);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  return (
    <section id="certificates" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-28 sm:px-8">
      <div
        className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-accent/8 blur-[130px]"
        aria-hidden="true"
      />
      <div className="relative">
        <SectionHeading
          index="05"
          eyebrow="Certificates"
          title="Credentials & milestones."
          description="Workshops, seminars, and appreciation awards from IIUC’s CSE community — click any card to view it full-screen."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.certificates.map((c, i) => (
            <motion.button
              key={c.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setActive(c)}
              className="group text-left"
              aria-label={`View certificate: ${c.title}`}
            >
              <SpotCard className="h-full overflow-hidden p-0">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={c.image}
                    alt={c.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/20 to-transparent" />
                  <span className="glass absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full text-accent opacity-0 transition-opacity group-hover:opacity-100">
                    <Expand size={14} />
                  </span>
                </div>
                <div className="p-5">
                  <span
                    className={`font-mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] tracking-wider uppercase ${
                      i % 2 === 0
                        ? "border-accent/35 bg-accent/10 text-accent"
                        : "border-violet-accent/40 bg-violet-accent/15 text-violet-200"
                    }`}
                  >
                    <Award size={11} /> {c.kind}
                  </span>
                  <h3 className="font-display mt-3 leading-snug font-semibold text-ink">{c.title}</h3>
                  <p className="mt-2 text-sm text-muted">{c.issuer}</p>
                  <p className="font-mono mt-1 text-[11px] text-muted/80">{c.date}</p>
                </div>
              </SpotCard>
            </motion.button>
          ))}
        </div>
      </div>

      {/* lightbox */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-8"
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${active.title} certificate`}
          >
            <button
              onClick={() => setActive(null)}
              className="glass absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:border-accent/50"
              aria-label="Close certificate viewer"
            >
              <X size={18} />
            </button>
            <motion.figure
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={active.image}
                alt={active.title}
                className="max-h-[74vh] w-auto rounded-2xl border border-white/15 object-contain shadow-[0_0_70px_rgba(0,229,255,0.18)]"
              />
              <figcaption className="mt-5 text-center">
                <p className="font-display text-lg font-semibold text-ink">{active.title}</p>
                <p className="font-mono mt-1 text-xs text-muted">
                  {active.kind} · {active.issuer} · {active.date}
                </p>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
