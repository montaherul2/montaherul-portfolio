import { useState } from "react";
import { ArrowDown, ArrowUp, Flag, Pencil, Plus, Trash2 } from "lucide-react";
import { usePortfolio } from "../../context/PortfolioContext";
import type { Project, ProjectCategory } from "../../types/portfolio";
import {
  ConfirmModal,
  EditorCard,
  ImageUploadButton,
  SelectField,
  TagInput,
  TextAreaField,
  TextField,
  ToggleField,
  dangerBtn,
  smallBtn,
} from "./fields";

const CATEGORIES: ProjectCategory[] = ["Web Apps", "AI & Data", "Front End"];

function blankProject(): Project {
  return {
    id: `project-${Date.now()}`,
    title: "New Project",
    kind: "Project",
    flagship: false,
    category: "Web Apps",
    accent: "cyan",
    summary: "One-line summary of the project.",
    problem: "What problem does it solve?",
    architecture: "How is it built?",
    role: "What was your role?",
    stack: ["JavaScript"],
    features: ["Key feature one"],
    github: "https://github.com/montaherul",
    liveUrl: "",
    imageUrl: "",
  };
}

export default function ProjectsEditor() {
  const { data, setData } = usePortfolio();
  const [selectedId, setSelectedId] = useState<string | null>(data.projects[0]?.id ?? null);
  const [toDelete, setToDelete] = useState<Project | null>(null);

  const selected = data.projects.find((p) => p.id === selectedId) ?? null;

  const update = (id: string, partial: Partial<Project>) =>
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...partial } : p)),
    }));

  const move = (index: number, dir: -1 | 1) =>
    setData((prev) => {
      const next = [...prev.projects];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, projects: next };
    });

  function addProject() {
    const p = blankProject();
    setData((prev) => ({ ...prev, projects: [...prev.projects, p] }));
    setSelectedId(p.id);
  }

  return (
    <EditorCard
      title="Projects Manager"
      description="Full CRUD for project cards and their case-study drawers. Reorder with the arrows — the order here is the order on the site."
    >
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-muted">{data.projects.length} projects</p>
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-violet-accent px-4 py-2 text-xs font-semibold text-[#050507] transition-transform hover:scale-[1.03]"
        >
          <Plus size={14} /> Add project
        </button>
      </div>

      <div className="space-y-2">
        {data.projects.map((p, i) => (
          <div
            key={p.id}
            className={`flex items-center gap-3 rounded-2xl border p-3 transition-colors ${
              selectedId === p.id ? "border-accent/50 bg-accent/5" : "border-white/8 bg-white/[0.02]"
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 truncate text-sm font-medium text-ink">
                {p.flagship && <Flag size={12} className="shrink-0 text-accent" />}
                {p.title}
              </p>
              <p className="font-mono mt-0.5 truncate text-[10px] text-muted">
                {p.category} · {p.kind}
              </p>
            </div>
            <button type="button" className={smallBtn} aria-label={`Move ${p.title} up`} disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp size={14} />
            </button>
            <button
              type="button"
              className={smallBtn}
              aria-label={`Move ${p.title} down`}
              disabled={i === data.projects.length - 1}
              onClick={() => move(i, 1)}
            >
              <ArrowDown size={14} />
            </button>
            <button
              type="button"
              className={smallBtn}
              aria-label={`Edit ${p.title}`}
              onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}
            >
              <Pencil size={14} />
            </button>
            <button type="button" className={dangerBtn} aria-label={`Delete ${p.title}`} onClick={() => setToDelete(p)}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <div className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <h4 className="font-display font-semibold text-ink">Editing: {selected.title}</h4>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Title" value={selected.title} onChange={(v) => update(selected.id, { title: v })} />
            <TextField label="Kind / label" value={selected.kind} onChange={(v) => update(selected.id, { kind: v })} />
            <SelectField
              label="Category"
              value={selected.category}
              options={CATEGORIES}
              onChange={(v) => update(selected.id, { category: v as ProjectCategory })}
            />
            <SelectField
              label="Accent"
              value={selected.accent}
              options={["cyan", "violet"]}
              onChange={(v) => update(selected.id, { accent: v as Project["accent"] })}
            />
          </div>
          <ToggleField label="Flagship project" checked={selected.flagship} onChange={(v) => update(selected.id, { flagship: v })} />
          <TextAreaField label="Summary (card text)" rows={2} value={selected.summary} onChange={(v) => update(selected.id, { summary: v })} />
          <TextAreaField label="Problem (case study)" rows={3} value={selected.problem} onChange={(v) => update(selected.id, { problem: v })} />
          <TextAreaField label="Architecture" rows={3} value={selected.architecture} onChange={(v) => update(selected.id, { architecture: v })} />
          <TextAreaField label="Your role" rows={2} value={selected.role} onChange={(v) => update(selected.id, { role: v })} />

          <TagInput label="Tech stack tags" value={selected.stack} onChange={(v) => update(selected.id, { stack: v })} />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] tracking-wider text-muted uppercase">Key features</span>
              <button
                type="button"
                onClick={() => update(selected.id, { features: [...selected.features, "New feature…"] })}
                className="glass inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-accent transition-colors hover:border-accent/50"
              >
                <Plus size={13} /> Add feature
              </button>
            </div>
            <div className="space-y-2">
              {selected.features.map((f, fi) => (
                <div key={fi} className="flex items-start gap-2">
                  <textarea
                    className="glass w-full resize-none rounded-xl px-3 py-2 text-sm text-ink outline-none focus:border-accent/60"
                    rows={2}
                    value={f}
                    onChange={(e) =>
                      update(selected.id, { features: selected.features.map((x, xi) => (xi === fi ? e.target.value : x)) })
                    }
                  />
                  <button
                    type="button"
                    className={`${dangerBtn} mt-1`}
                    aria-label="Remove feature"
                    onClick={() => update(selected.id, { features: selected.features.filter((_, xi) => xi !== fi) })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="GitHub URL" value={selected.github} onChange={(v) => update(selected.id, { github: v })} />
            <TextField
              label="Live URL (optional)"
              value={selected.liveUrl}
              onChange={(v) => update(selected.id, { liveUrl: v })}
              placeholder="Empty = falls back to website URL"
            />
          </div>
          <div>
            <TextField
              label="Thumbnail image URL (optional)"
              value={selected.imageUrl}
              onChange={(v) => update(selected.id, { imageUrl: v })}
              placeholder="https://… or /images/…"
            />
            <div className="mt-3 flex items-center gap-4">
              <ImageUploadButton onDataUrl={(url) => update(selected.id, { imageUrl: url })} />
              {selected.imageUrl && (
                <img src={selected.imageUrl} alt="Thumbnail preview" className="h-16 w-28 rounded-xl border border-white/10 object-cover" />
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!toDelete}
        title={`Delete “${toDelete?.title}”?`}
        message="This removes the project card and its case study from the live site. You can re-add it later, or Reset to Default to restore the seed data."
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) {
            setData((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== toDelete.id) }));
            if (selectedId === toDelete.id) setSelectedId(null);
          }
          setToDelete(null);
        }}
      />
    </EditorCard>
  );
}
