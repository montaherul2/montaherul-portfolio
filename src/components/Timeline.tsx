import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Briefcase, GraduationCap } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { usePortfolio } from "../context/PortfolioContext";

export default function Timeline() {
  const { data } = usePortfolio();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 55%"],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  return (
    <section id="experience" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-28 sm:px-8">
      <div
        className="absolute top-1/4 -right-32 h-96 w-96 rounded-full bg-violet-accent/10 blur-[130px]"
        aria-hidden="true"
      />
      <div className="relative">
        <SectionHeading
          index="04"
          eyebrow="Experience & Education"
          title="The path so far."
          description="Industry experience in a remote team, alongside a CSE degree focused on software, databases, networks, and security."
        />

        <div ref={ref} className="relative mx-auto max-w-3xl pl-10 sm:pl-0">
          {/* track */}
          <div className="absolute top-0 bottom-0 left-[11px] w-px bg-white/10 sm:left-1/2 sm:-translate-x-1/2" aria-hidden="true" />
          {/* progress fill */}
          <motion.div
            style={{ scaleY }}
            className="absolute top-0 bottom-0 left-[11px] w-[2px] origin-top bg-gradient-to-b from-accent via-accent to-violet-accent shadow-[0_0_12px_rgba(0,229,255,0.7)] sm:left-1/2 sm:-translate-x-1/2"
            aria-hidden="true"
          />

          <div className="space-y-12">
            {data.experience.map((item, i) => {
              const left = i % 2 === 0;
              const accent = i % 2 === 0 ? "cyan" : "violet";
              const Icon = i === 0 ? Briefcase : GraduationCap;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative sm:w-1/2 ${left ? "sm:pr-14" : "sm:ml-auto sm:pl-14"}`}
                >
                  {/* node */}
                  <span
                    className={`absolute top-6 flex h-6 w-6 items-center justify-center rounded-full border ${
                      accent === "cyan"
                        ? "-left-10 border-accent/60 bg-[#050507] text-accent shadow-[0_0_16px_rgba(0,229,255,0.5)] sm:left-auto sm:-right-3"
                        : "-left-10 border-violet-accent/60 bg-[#050507] text-violet-300 shadow-[0_0_16px_rgba(124,58,237,0.5)] sm:-left-3"
                    }`}
                    style={left ? undefined : undefined}
                    aria-hidden="true"
                  >
                    <span className={`h-2 w-2 rounded-full ${accent === "cyan" ? "bg-accent" : "bg-violet-400"}`} />
                  </span>

                  <div className="glass spot-card rounded-3xl p-6 sm:p-7">
                    <p className={`font-mono text-[11px] tracking-[0.2em] uppercase ${accent === "cyan" ? "text-accent" : "text-violet-300"}`}>
                      {item.period}
                    </p>
                    <h3 className="font-display mt-3 flex items-center gap-2 text-xl font-bold text-ink">
                      <Icon size={19} className={accent === "cyan" ? "text-accent" : "text-violet-300"} />
                      {item.title}
                    </h3>
                    <p className="font-mono mt-1 text-xs text-muted">{item.org}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{item.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
