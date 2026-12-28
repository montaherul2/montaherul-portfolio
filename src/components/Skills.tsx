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
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const radiusRef = useRef(170);
  const activeRef = useRef("All");
  const categoriesRef = useRef<string[]>([]);
  const visibleRef = useRef(true);
  const rotRef = useRef({ yaw: 0, pitch: -0.16, paused: false, dragging: false, lastX: 0, lastY: 0 });
  const points = useMemo(() => spherePoints(ALL.length), [ALL.length]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    categoriesRef.current = ALL.map((a) => a.category);
  }, [ALL]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () =>
      (radiusRef.current = Math.max(105, Math.min(225, el.clientWidth / 2 - 36)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // JS-driven rotation: depth-based opacity/scale per tag (works everywhere,
  // unlike CSS backface-visibility tricks). Pauses on hover / while dragging /
  // when off-screen / with prefers-reduced-motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rotRef.current.paused = true;
    }
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visibleRef.current) return;
      const rot = rotRef.current;
      if (!rot.paused && !rot.dragging) rot.yaw += 0.0032;
      const radius = radiusRef.current;
      const cosY = Math.cos(rot.yaw);
      const sinY = Math.sin(rot.yaw);
      const cosX = Math.cos(rot.pitch);
      const sinX = Math.sin(rot.pitch);
      const activeCat = activeRef.current;
      tagRefs.current.forEach((el, i) => {
        const p = points[i];
        if (!el || !p) return;
        // rotateY then rotateX
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const depth = (z2 + 1) / 2; // 0 back → 1 front
        const lit = activeCat === "All" || categoriesRef.current[i] === activeCat;
        el.style.transform = `translate(-50%, -50%) translate3d(${x1 * radius}px, ${y2 * radius}px, ${z2 * radius}px) scale(${0.74 + depth * 0.34})`;
        el.style.opacity = lit ? `${0.32 + depth * 0.68}` : `${(0.32 + depth * 0.68) * 0.18}`;
        el.style.zIndex = `${Math.round(depth * 20) + (lit ? 30 : 0)}`;
        const litKey = lit ? "1" : "0";
        if (el.dataset.lit !== litKey) {
          el.dataset.lit = litKey;
          el.style.borderColor = lit ? "rgba(0,229,255,0.5)" : "rgba(255,255,255,0.1)";
          el.style.background = lit ? "rgba(0,229,255,0.09)" : "rgba(255,255,255,0.03)";
          el.style.color = lit ? "#a5f3fc" : "#94a3b8";
          el.style.boxShadow =
            lit && activeCat !== "All" ? "0 0 18px rgba(0,229,255,0.35)" : "0 0 10px rgba(0,0,0,0.35)";
          el.style.textShadow = lit ? "0 0 12px rgba(0,229,255,0.65)" : "none";
        }
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [points]);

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
          index="06"
          eyebrow="Skills"
          title="The tech orbit."
          description="A rotating 3D-style tag sphere of everything in the toolkit. Pick a category to light up its nodes — drag the sphere to spin it, hover to pause."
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
          className="relative mx-auto flex h-[380px] max-w-3xl cursor-grab touch-pan-y items-center justify-center select-none active:cursor-grabbing sm:h-[460px]"
          style={{ perspective: "1100px" }}
          aria-label="Rotating skill tag cloud — drag to spin, hover to pause"
          onMouseEnter={() => {
            rotRef.current.paused = true;
          }}
          onMouseLeave={() => {
            rotRef.current.paused = false;
          }}
          onPointerDown={(e) => {
            const rot = rotRef.current;
            rot.dragging = true;
            rot.lastX = e.clientX;
            rot.lastY = e.clientY;
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            const rot = rotRef.current;
            if (!rot.dragging) return;
            rot.yaw += (e.clientX - rot.lastX) * 0.006;
            rot.pitch = Math.max(-0.95, Math.min(0.95, rot.pitch + (e.clientY - rot.lastY) * 0.004));
            rot.lastX = e.clientX;
            rot.lastY = e.clientY;
          }}
          onPointerUp={() => {
            rotRef.current.dragging = false;
          }}
          onPointerCancel={() => {
            rotRef.current.dragging = false;
          }}
        >
          {/* orbit rings */}
          <div className="ring-spin pointer-events-none absolute h-[300px] w-[300px] rounded-full border border-dashed border-accent/20 sm:h-[400px] sm:w-[400px]" aria-hidden="true" />
          <div className="pointer-events-none absolute h-[230px] w-[230px] rounded-full border border-violet-accent/15 sm:h-[300px] sm:w-[300px]" aria-hidden="true" />

          {/* tags are positioned every frame by the rAF loop above */}
          <div className="relative h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
            {ALL.map((skill, i) => (
              <span
                key={`${skill.name}-${i}`}
                ref={(el) => {
                  tagRefs.current[i] = el;
                }}
                data-lit={matches(skill.category) ? "1" : "0"}
                className="font-mono pointer-events-none absolute top-0 left-0 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] whitespace-nowrap text-muted sm:text-xs"
                style={{ transform: "translate(-50%, -50%)", willChange: "transform, opacity" }}
              >
                {skill.name}
              </span>
            ))}
          </div>
          <p className="font-mono pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.25em] whitespace-nowrap text-muted/60 uppercase">
            Drag to spin · hover to pause
          </p>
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
