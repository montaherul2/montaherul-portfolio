import { type ReactNode, type MouseEvent, useRef, lazy, Suspense } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Mail, Terminal, ArrowDown } from "lucide-react";
import { FiGithub, FiLinkedin } from "react-icons/fi";

const HeroCanvas = lazy(() => import("./HeroCanvas"));
import { scrollToId } from "../lib/scroll";
import { usePortfolio } from "../context/PortfolioContext";

function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function AccentLastWords({ text, count = 1 }: { text: string; count?: number }) {
  const words = text.trim().split(/\s+/);
  if (words.length <= count) return <>{text}</>;
  const head = words.slice(0, -count).join(" ");
  const tail = words.slice(-count).join(" ");
  return (
    <>
      {head} <span className="text-gradient">{tail}</span>
    </>
  );
}

function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 180, damping: 16, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 180, damping: 16, mass: 0.4 });

  function onMove(e: MouseEvent) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.28);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.28);
  }
  function onLeave() {
    x.set(0);
    y.set(0);
  }
  return (
    <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} style={{ x, y }} className="inline-block">
      {children}
    </motion.div>
  );
}

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
};

export default function Hero({ onOpenTerminal }: { onOpenTerminal: () => void }) {
  const { data } = usePortfolio();
  const hero = data.hero;
  const contact = data.contact;
  return (
    <section id="home" className="relative flex min-h-svh items-center overflow-hidden pt-28 pb-20">
      {/* backdrop */}
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div
        className="absolute -top-40 right-[-10%] h-[34rem] w-[34rem] rounded-full bg-accent/10 blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-[-20%] left-[-8%] h-[30rem] w-[30rem] rounded-full bg-violet-accent/15 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-4">
        <div>
          {hero.showAvailability && (
            <motion.div {...fadeUp} transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}>
              <span className="glass font-mono inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[11px] tracking-wide text-slate-200 sm:text-xs">
                <span className="live-dot h-2 w-2 rounded-full bg-live" aria-hidden="true" />
                {hero.availabilityText}
              </span>
            </motion.div>
          )}

          <motion.h1
            {...fadeUp}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-7 text-[2.9rem] leading-[0.98] font-bold tracking-tight text-ink sm:text-6xl lg:text-7xl"
          >
            <AccentLastWords text={hero.headline} />
          </motion.h1>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-5 text-xl font-medium text-slate-200 sm:text-2xl"
          >
            {hero.subHeadline}
          </motion.p>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.8, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono mt-5 text-xs text-muted sm:text-sm"
          >
            {hero.stackLine}
          </motion.p>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.8, delay: 0.46, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl leading-relaxed text-muted"
          >
            {hero.bio}
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.8, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <button
                onClick={() => scrollToId("projects")}
                className="rounded-full bg-gradient-to-r from-accent to-violet-accent px-7 py-3.5 text-sm font-semibold text-[#050507] shadow-[0_0_28px_rgba(0,229,255,0.35)] transition-shadow hover:shadow-[0_0_44px_rgba(0,229,255,0.55)]"
              >
                Explore Projects
              </button>
            </Magnetic>
            <Magnetic>
              <button
                onClick={onOpenTerminal}
                className="glass font-mono inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm text-accent transition-all hover:border-accent/50 hover:shadow-[0_0_24px_rgba(0,229,255,0.25)]"
              >
                <Terminal size={16} /> Open Terminal
              </button>
            </Magnetic>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.8, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted"
          >
            <a href={contact.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-accent">
              <FiGithub size={14} /> {displayUrl(contact.github)}
            </a>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-accent">
              <FiLinkedin size={14} /> {displayUrl(contact.linkedin)}
            </a>
            <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 transition-colors hover:text-accent">
              <Mail size={14} /> {contact.email}
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto h-[340px] w-full max-w-[540px] sm:h-[440px] lg:h-[540px]"
          aria-label="3D visualization of a glass server core with orbiting technology badges"
        >
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
                <div className="floaty h-44 w-44 animate-pulse rounded-[2rem] border border-accent/40 bg-accent/5" />
              </div>
            }
          >
            <HeroCanvas />
          </Suspense>
          <p className="font-mono pointer-events-none absolute inset-x-0 -bottom-2 text-center text-[10px] tracking-[0.25em] text-muted/70 uppercase">
            Move your cursor — the core follows
          </p>
        </motion.div>
      </div>

      <button
        onClick={() => scrollToId("about")}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1 text-muted transition-colors hover:text-accent md:flex"
        aria-label="Scroll to about section"
      >
        <span className="font-mono text-[10px] tracking-[0.3em] uppercase">Scroll</span>
        <ArrowDown size={16} className="animate-bounce" />
      </button>
    </section>
  );
}
