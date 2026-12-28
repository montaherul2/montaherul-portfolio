import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import SectionHeading from "./SectionHeading";
import { usePortfolio } from "../context/PortfolioContext";

/** Fibonacci-sphere placement for the tag cloud. */
function spherePoints(n: number) {
  const pts: { x: number; y: number; z: number }[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
  }
  return pts;
}

export default function Skills() {
  const { data } = usePortfolio();
  const skillCategories = data.skills;
  const ALL = useMemo(
    () => skillCategories.flatMap((c) => c.skills.map((s) => ({ name: s, category: c.name }))),
    [skillCategories],
  );
  const [active, setActive] = useState<string>("All");
  const wrapRef = useRef<HTMLDivElement>(null);
  const [radius, setRadius] = useState(170);
  const points = useMemo(() => spherePoints(ALL.length), [ALL.length]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setRadius(Math.max(110, Math.min(230, el.clientWidth / 2 - 30)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (active !== "All" && !skillCategories.some((c) => c.name === active)) setActive("All");
  }, [skillCategories, active]);

  const matches = (category: string) => active === "All" || active === category;

  return (
    <section id="skills" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-28 sm:px-8">
      <div
        className="absolute top-1/3 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-violet-accent/10 blur-[140px]"
        aria-hidden="true"
      />
      <div className="relative">
        <SectionHeading
          index="05"
          eyebrow="Skills"
          title="The tech orbit."
          description="A rotating 3D-style tag sphere of everything in the toolkit. Pick a category to light up its nodes — hover the sphere to pause it."
        />

        <div className="mb-10 flex flex-wrap justify-center gap-2.5">
          {["All", ...skillCategories.map((c) => c.name)].map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              aria-pressed={active === cat}
              className={`font-mono rounded-full px-5 py-2.5 text-xs tracking-wide transition-all ${
                active === cat
                  ? "bg-gradient-to-r from-accent to-violet-accent font-bold text-[#050507] shadow-[0_0_22px_rgba(0,229,255,0.35)]"
                  : "glass text-muted hover:border-accent/40 hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div
          ref={wrapRef}
          className="sphere-wrap relative mx-auto flex h-[380px] max-w-3xl items-center justify-center sm:h-[460px]"
          style={{ perspective: "1100px" }}
          aria-label="Rotating skill tag cloud"
        >
          {/* orbit rings */}
          <div className="ring-spin pointer-events-none absolute h-[300px] w-[300px] rounded-full border border-dashed border-accent/20 sm:h-[400px] sm:w-[400px]" aria-hidden="true" />
          <div className="pointer-events-none absolute h-[230px] w-[230px] rounded-full border border-violet-accent/15 sm:h-[300px] sm:w-[300px]" aria-hidden="true" />

          <div className="sphere-rotor relative h-0 w-0">
            {ALL.map((skill, i) => {
              const p = points[i];
              const lit = matches(skill.category);
              return (
                <span
                  key={`${skill.name}-${i}`}
                  className="font-mono absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-1.5 text-[11px] whitespace-nowrap transition-all duration-500 sm:text-xs"
                  style={{
                    transform: `translate3d(${p.x * radius}px, ${p.y * radius}px, ${p.z * radius}px)`,
                    backfaceVisibility: "hidden",
                    borderColor: lit ? "rgba(0,229,255,0.45)" : "rgba(255,255,255,0.1)",
                    background: lit ? "rgba(0,229,255,0.08)" : "rgba(255,255,255,0.03)",
                    color: lit ? "#a5f3fc" : "#94a3b8",
                    opacity: lit ? 1 : 0.22,
                    boxShadow: lit && active !== "All" ? "0 0 18px rgba(0,229,255,0.35)" : "none",
                    textShadow: lit ? "0 0 12px rgba(0,229,255,0.6)" : "none",
                  }}
                >
                  {skill.name}
                </span>
              );
            })}
          </div>
        </div>

        <div className="mx-auto mt-8 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {skillCategories.map((c, i) => (
            <motion.button
              key={c.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              onClick={() => setActive(active === c.name ? "All" : c.name)}
              className={`glass rounded-2xl p-4 text-left transition-all hover:border-accent/40 ${
                active === c.name ? "border-accent/60 shadow-[0_0_22px_rgba(0,229,255,0.2)]" : ""
              }`}
              aria-pressed={active === c.name}
            >
              <p className={`font-mono text-[11px] tracking-[0.2em] uppercase ${active === c.name ? "text-accent" : "text-violet-300"}`}>
                {c.name}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">{c.skills.join(" · ")}</p>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
