import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Terminal, Menu, X } from "lucide-react";
import { scrollToId, scrollToTop } from "../lib/scroll";
import { usePortfolio } from "../context/PortfolioContext";

const LINKS = [
  { label: "About", id: "about" },
  { label: "Projects", id: "projects" },
  { label: "GitHub", id: "github" },
  { label: "Experience", id: "experience" },
  { label: "Skills", id: "skills" },
  { label: "Certificates", id: "certificates" },
];

export default function Navbar({ onOpenTerminal }: { onOpenTerminal: () => void }) {
  const { data } = usePortfolio();
  const initials = data.hero.name.trim().split(/\s+/).map((w) => w[0]?.toUpperCase() ?? "").join("") || "MI";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function go(id: string) {
    setOpen(false);
    scrollToId(id);
  }

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5"
    >
      <div
        className={`glass-strong mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full py-2 pr-2 pl-5 transition-shadow duration-500 sm:pl-6 ${
          scrolled ? "shadow-[0_0_36px_rgba(0,229,255,0.12)]" : ""
        }`}
      >
        <button
          onClick={scrollToTop}
          className="font-display text-xl font-bold tracking-tight text-ink"
          aria-label="Montaherul Islam — back to top"
        >
          {initials}<span className="text-accent">.</span>
        </button>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:bg-white/5 hover:text-ink"
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenTerminal}
            className="glass flex h-9 w-9 items-center justify-center rounded-full text-accent transition-all hover:border-accent/50 hover:shadow-[0_0_16px_rgba(0,229,255,0.35)]"
            aria-label="Open terminal"
            title="Open terminal"
          >
            <Terminal size={16} />
          </button>
          <button
            onClick={() => go("contact")}
            className="hidden rounded-full bg-gradient-to-r from-accent to-violet-accent px-5 py-2 text-sm font-semibold text-[#050507] transition-transform hover:scale-[1.03] sm:block"
          >
            Contact
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            className="glass flex h-9 w-9 items-center justify-center rounded-full text-ink md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="glass-strong mx-auto mt-2 max-w-5xl rounded-3xl p-3 md:hidden"
            aria-label="Mobile navigation"
          >
            {LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className="block w-full rounded-2xl px-4 py-3 text-left text-sm text-muted transition-colors hover:bg-white/5 hover:text-ink"
              >
                {l.label}
              </button>
            ))}
            <button
              onClick={() => go("contact")}
              className="mt-2 w-full rounded-2xl bg-gradient-to-r from-accent to-violet-accent px-4 py-3 text-sm font-semibold text-[#050507]"
            >
              Contact
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
