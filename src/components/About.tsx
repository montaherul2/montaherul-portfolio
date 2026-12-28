import { motion } from "framer-motion";
import { MapPin, Globe2, Code2, ShieldCheck, BrainCircuit } from "lucide-react";
import SpotCard from "./SpotCard";
import SectionHeading from "./SectionHeading";
import { useDhakaClock } from "../hooks/useNow";
import { usePortfolio } from "../context/PortfolioContext";

const PILLAR_STYLES = [
  { icon: Code2, color: "text-accent", chip: "border-accent/30 bg-accent/10" },
  { icon: ShieldCheck, color: "text-live", chip: "border-live/30 bg-live/10" },
  { icon: BrainCircuit, color: "text-violet-300", chip: "border-violet-accent/40 bg-violet-accent/15" },
];
const STAT_COLORS = ["text-accent", "text-violet-300", "text-ink"];

function GlobeGraphic() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
      <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(0,229,255,0.35)" strokeWidth="1" />
      <ellipse cx="60" cy="60" rx="44" ry="16" fill="none" stroke="rgba(0,229,255,0.25)" strokeWidth="1" />
      <ellipse cx="60" cy="60" rx="16" ry="44" fill="none" stroke="rgba(124,58,237,0.35)" strokeWidth="1" />
      <line x1="16" y1="60" x2="104" y2="60" stroke="rgba(124,58,237,0.3)" strokeWidth="1" />
      <line x1="60" y1="16" x2="60" y2="104" stroke="rgba(0,229,255,0.2)" strokeWidth="1" />
      <circle cx="78" cy="44" r="3.5" fill="#10b981" />
      <circle cx="78" cy="44" r="8" fill="none" stroke="#10b981" strokeOpacity="0.5" strokeWidth="1" />
    </svg>
  );
}

const reveal = (delay: number) => ({
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export default function About() {
  const { time, date } = useDhakaClock();
  const { data } = usePortfolio();
  const about = data.about;

  return (
    <section id="about" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-28 sm:px-8">
      <div
        className="absolute top-0 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-violet-accent/10 blur-[130px]"
        aria-hidden="true"
      />
      <div className="relative">
        <SectionHeading
          index="01"
          eyebrow="About & Identity"
          title="The engineer behind the glass."
          description="A CSE student who builds secure, database-backed web systems — and experiments with AI agents on the side."
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1 — portrait + bio (large) */}
          <motion.div {...reveal(0)} className="md:col-span-2 lg:row-span-2">
            <SpotCard className="flex h-full flex-col overflow-hidden p-0">
              <div className="relative h-64 overflow-hidden sm:h-72">
                <img
                  src={data.hero.portraitImageUrl || "/images/portrait.jpg"}
                  alt={`Portrait of ${data.hero.name}`}
                  className="h-full w-full object-cover object-[50%_18%]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-transparent" />
                <span className="glass font-mono absolute bottom-4 left-4 rounded-full px-3 py-1.5 text-[11px] text-accent">
                  {data.hero.name}
                </span>
              </div>
              <div className="flex-1 p-6 sm:p-7">
                <h3 className="font-display text-2xl font-bold text-ink">{about.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{about.bio}</p>
                <p className="mt-3 leading-relaxed text-muted">{about.bioSecondary}</p>
              </div>
            </SpotCard>
          </motion.div>

          {/* Card 2 — location + live clock */}
          <motion.div {...reveal(0.1)}>
            <SpotCard className="flex h-full items-center gap-5 p-6">
              <div className="relative h-24 w-24 shrink-0">
                <GlobeGraphic />
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                  <MapPin size={14} className="text-accent" /> {about.location}
                </p>
                <p className="font-mono mt-2 text-2xl font-bold text-accent tabular-nums">{time}</p>
                <p className="font-mono mt-1 text-[11px] tracking-wider text-muted">
                  {date} · UTC+6 <Globe2 size={11} className="inline text-violet-300" />
                </p>
              </div>
            </SpotCard>
          </motion.div>

          {/* Card 4 — stats */}
          <motion.div {...reveal(0.2)}>
            <SpotCard className="flex h-full items-center p-6">
              <div className="grid w-full grid-cols-3 gap-2 text-center">
                {about.stats.map((s, i) => (
                  <div key={`${s.label}-${i}`}>
                    <p className={`font-display text-2xl font-bold sm:text-3xl ${STAT_COLORS[i % STAT_COLORS.length]}`}>
                      {s.value}
                    </p>
                    <p className="font-mono mt-1 text-[10px] tracking-wider text-muted uppercase">{s.label}</p>
                  </div>
                ))}
              </div>
            </SpotCard>
          </motion.div>

          {/* Card 3 — core pillars (wide) */}
          <motion.div {...reveal(0.15)} className="md:col-span-2">
            <SpotCard className="h-full p-6 sm:p-7">
              <div className="grid gap-6 sm:grid-cols-3">
                {about.pillars.map((p, i) => {
                  const style = PILLAR_STYLES[i % PILLAR_STYLES.length];
                  const Icon = style.icon;
                  return (
                    <div key={`${p.title}-${i}`}>
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${style.chip} ${style.color}`}>
                        <Icon size={18} />
                      </span>
                      <h3 className="font-display mt-3 font-semibold text-ink">{p.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.text}</p>
                    </div>
                  );
                })}
              </div>
            </SpotCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
