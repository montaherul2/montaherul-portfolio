import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { usePortfolio } from "../../context/PortfolioContext";
import { ConfirmModal, EditorCard, ImageUploadButton, TextField, dangerBtn } from "./fields";

export default function CertificatesEditor() {
  const { data, setData } = usePortfolio();
  const [toDelete, setToDelete] = useState<number | null>(null);

  const update = (index: number, partial: Partial<(typeof data.certificates)[number]>) =>
    setData((prev) => ({
      ...prev,
      certificates: prev.certificates.map((x, xi) => (xi === index ? { ...x, ...partial } : x)),
    }));

  return (
    <EditorCard title="Certificates Manager" description="Gallery cards with a full-screen lightbox on the live site.">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-muted">{data.certificates.length} certificates</p>
        <button
          type="button"
          onClick={() =>
            setData((prev) => ({
              ...prev,
              certificates: [...prev.certificates, { title: "New Certificate", kind: "Certificate", issuer: "Issuer", date: "Year", image: "" }],
            }))
          }
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-violet-accent px-4 py-2 text-xs font-semibold text-[#050507] transition-transform hover:scale-[1.03]"
        >
          <Plus size={14} /> Add certificate
        </button>
      </div>

      <div className="space-y-4">
        {data.certificates.map((c, i) => (
          <div key={i} className="space-y-4 rounded-2xl border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between">
              <p className="min-w-0 truncate text-sm font-medium text-ink">{c.title || `Certificate ${i + 1}`}</p>
              <button type="button" className={dangerBtn} aria-label={`Delete ${c.title}`} onClick={() => setToDelete(i)}>
                <Trash2 size={14} />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Title" value={c.title} onChange={(v) => update(i, { title: v })} />
              <TextField label="Kind (badge)" value={c.kind} onChange={(v) => update(i, { kind: v })} />
              <TextField label="Issuer" value={c.issuer} onChange={(v) => update(i, { issuer: v })} />
              <TextField label="Date" value={c.date} onChange={(v) => update(i, { date: v })} />
            </div>
            <TextField label="Image URL" value={c.image} onChange={(v) => update(i, { image: v })} placeholder="/images/cert.jpg or https://…" />
            <div className="flex items-center gap-4">
              <ImageUploadButton onDataUrl={(url) => update(i, { image: url })} />
              {c.image && (
                <img src={c.image} alt="Certificate preview" className="h-20 w-36 rounded-xl border border-white/10 object-cover object-top" />
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={toDelete !== null}
        title="Delete certificate?"
        message="This certificate will be removed from the live gallery."
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete !== null) {
            setData((prev) => ({ ...prev, certificates: prev.certificates.filter((_, xi) => xi !== toDelete) }));
          }
          setToDelete(null);
        }}
      />
    </EditorCard>
  );
}
