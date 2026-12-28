import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { usePortfolio } from "../../context/PortfolioContext";
import { ConfirmModal, EditorCard, TextAreaField, TextField, dangerBtn, smallBtn } from "./fields";

export default function ExperienceEditor() {
  const { data, setData } = usePortfolio();
  const [toDelete, setToDelete] = useState<number | null>(null);

  const update = (index: number, partial: Partial<(typeof data.experience)[number]>) =>
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((x, xi) => (xi === index ? { ...x, ...partial } : x)),
    }));

  const move = (index: number, dir: -1 | 1) =>
    setData((prev) => {
      const next = [...prev.experience];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, experience: next };
    });

  return (
    <EditorCard
      title="Experience & Education"
      description="Timeline entries in display order. Accent colours alternate cyan / violet automatically."
    >
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-muted">{data.experience.length} entries</p>
        <button
          type="button"
          onClick={() =>
            setData((prev) => ({
              ...prev,
              experience: [...prev.experience, { period: "Year — Year", title: "New role", org: "Organisation", description: "What happened here…" }],
            }))
          }
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-violet-accent px-4 py-2 text-xs font-semibold text-[#050507] transition-transform hover:scale-[1.03]"
        >
          <Plus size={14} /> Add entry
        </button>
      </div>

      <div className="space-y-4">
        {data.experience.map((item, i) => (
          <div key={i} className="space-y-4 rounded-2xl border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs text-muted">
                #{i + 1} — {item.title || "Untitled"}
              </p>
              <div className="flex gap-2">
                <button type="button" className={smallBtn} aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className={smallBtn}
                  aria-label="Move down"
                  disabled={i === data.experience.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={14} />
                </button>
                <button type="button" className={dangerBtn} aria-label="Delete entry" onClick={() => setToDelete(i)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField label="Period" value={item.period} onChange={(v) => update(i, { period: v })} />
              <TextField label="Title" value={item.title} onChange={(v) => update(i, { title: v })} />
              <TextField label="Organisation · place" value={item.org} onChange={(v) => update(i, { org: v })} />
            </div>
            <TextAreaField label="Description" rows={3} value={item.description} onChange={(v) => update(i, { description: v })} />
          </div>
        ))}
      </div>

      <ConfirmModal
        open={toDelete !== null}
        title="Delete timeline entry?"
        message="This entry will be removed from the live timeline."
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete !== null) {
            setData((prev) => ({ ...prev, experience: prev.experience.filter((_, xi) => xi !== toDelete) }));
          }
          setToDelete(null);
        }}
      />
    </EditorCard>
  );
}
