import { Plus, Trash2 } from "lucide-react";
import { usePortfolio } from "../../context/PortfolioContext";
import { EditorCard, TextAreaField, TextField, dangerBtn } from "./fields";

export default function AboutEditor() {
  const { data, patch } = usePortfolio();
  const about = data.about;
  const set = (partial: Partial<typeof about>) => patch({ about: { ...about, ...partial } });

  return (
    <EditorCard title="About & Stats" description="Bio copy, location, core pillars and the stat counters.">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Card title" value={about.title} onChange={(v) => set({ title: v })} />
        <TextField label="Location" value={about.location} onChange={(v) => set({ location: v })} />
      </div>
      <TextAreaField label="Bio (paragraph 1)" rows={4} value={about.bio} onChange={(v) => set({ bio: v })} />
      <TextAreaField label="Bio (paragraph 2)" rows={3} value={about.bioSecondary} onChange={(v) => set({ bioSecondary: v })} />

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h4 className="font-mono text-[11px] tracking-wider text-muted uppercase">Core pillars</h4>
          <button
            type="button"
            onClick={() => set({ pillars: [...about.pillars, { title: "New pillar", text: "Describe it…" }] })}
            className="glass inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-accent transition-colors hover:border-accent/50"
          >
            <Plus size={13} /> Add pillar
          </button>
        </div>
        <div className="space-y-3">
          {about.pillars.map((p, i) => (
            <div key={i} className="grid items-end gap-3 rounded-2xl border border-white/8 bg-white/[0.02] p-4 sm:grid-cols-[1fr_1.4fr_auto]">
              <TextField
                label={`Pillar ${i + 1} title`}
                value={p.title}
                onChange={(v) => set({ pillars: about.pillars.map((x, xi) => (xi === i ? { ...x, title: v } : x)) })}
              />
              <TextField
                label="Text"
                value={p.text}
                onChange={(v) => set({ pillars: about.pillars.map((x, xi) => (xi === i ? { ...x, text: v } : x)) })}
              />
              <button
                type="button"
                className={dangerBtn}
                aria-label={`Remove pillar ${p.title}`}
                onClick={() => set({ pillars: about.pillars.filter((_, xi) => xi !== i) })}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h4 className="font-mono text-[11px] tracking-wider text-muted uppercase">Stats</h4>
          <button
            type="button"
            onClick={() => set({ stats: [...about.stats, { value: "0+", label: "New stat" }] })}
            className="glass inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-accent transition-colors hover:border-accent/50"
          >
            <Plus size={13} /> Add stat
          </button>
        </div>
        <div className="space-y-3">
          {about.stats.map((s, i) => (
            <div key={i} className="grid items-end gap-3 rounded-2xl border border-white/8 bg-white/[0.02] p-4 sm:grid-cols-[120px_1fr_auto]">
              <TextField
                label="Value"
                value={s.value}
                onChange={(v) => set({ stats: about.stats.map((x, xi) => (xi === i ? { ...x, value: v } : x)) })}
              />
              <TextField
                label="Label"
                value={s.label}
                onChange={(v) => set({ stats: about.stats.map((x, xi) => (xi === i ? { ...x, label: v } : x)) })}
              />
              <button
                type="button"
                className={dangerBtn}
                aria-label={`Remove stat ${s.label}`}
                onClick={() => set({ stats: about.stats.filter((_, xi) => xi !== i) })}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </EditorCard>
  );
}
