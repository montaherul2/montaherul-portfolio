import { motion } from "framer-motion";

interface Props {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}

export default function SectionHeading({ index, eyebrow, title, description }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mb-12 md:mb-16"
    >
      <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
        <span className="text-violet-accent">{index}</span> — {eyebrow}
      </p>
      <h2 className="font-display mt-4 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
        {title}
      </h2>
      {description && <p className="mt-4 max-w-2xl leading-relaxed text-muted">{description}</p>}
      <div className="mt-6 h-px w-24 bg-gradient-to-r from-accent to-violet-accent" />
    </motion.div>
  );
}
