import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { usePortfolio } from "../../context/PortfolioContext";
import { ConfirmModal, EditorCard, TagInput, TextField, dangerBtn } from "./fields";

export default function SkillsEditor() {
  const { data, setData } = usePortfolio();
  const [toDelete, setToDelete] = useState<number | null>(null);

  const updateCat = (index: number, partial: Partial<(typeof data.skills)[number]>) =>
    setData((prev) => ({
      ...prev,
      skills: prev.skills.map((x, xi) => (xi === index ? { ...x, ...partial } : x)),
    }));

  return (
    <EditorCard
      title="Skills Manager"
      description="Categories and tags feed the live 3D orbiting tech cloud and the terminal `skills` output instantly."
    >
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-muted">
          {data.skills.length} categories · {data.skills.reduce((n, c) => n + c.skills.length, 0)} skills
        </p>
        <button
          type="button"
          onClick={() =>
            setData((prev) => ({ ...prev, skills: [...prev.skills, { name: "New Category", skills: ["Skill"] }] }))
          }
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-violet-accent px-4 py-2 text-xs font-semibold text-[#050507] transition-transform hover:scale-[1.03]"
        >
          <Plus size={14} /> Add category
        </button>
      </div>

      <div className="space-y-4">
        {data.skills.map((c, i) => (
          <div key={i} className="space-y-4 rounded-2xl border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <TextField label="Category name" value={c.name} onChange={(v) => updateCat(i, { name: v })} />
              </div>
              <button type="button" className={dangerBtn} aria-label={`Delete category ${c.name}`} onClick={() => setToDelete(i)}>
                <Trash2 size={14} />
              </button>
            </div>
            <TagInput label="Skills in this category" value={c.skills} onChange={(v) => updateCat(i, { skills: v })} />
          </div>
        ))}
      </div>

      <ConfirmModal
        open={toDelete !== null}
        title="Delete skill category?"
        message="The category and all its tags will be removed from the tech cloud."
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete !== null) {
            setData((prev) => ({ ...prev, skills: prev.skills.filter((_, xi) => xi !== toDelete) }));
          }
          setToDelete(null);
        }}
      />
    </EditorCard>
  );
}
