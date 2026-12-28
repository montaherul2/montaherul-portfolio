import { usePortfolio } from "../../context/PortfolioContext";
import type { Intensity } from "../../types/portfolio";
import { EditorCard, SelectField, TextField } from "./fields";

const INTENSITIES: Intensity[] = ["High", "Balanced", "Low"];

export default function ContactEditor() {
  const { data, patch } = usePortfolio();
  const contact = data.contact;
  const set = (partial: Partial<typeof contact>) => patch({ contact: { ...contact, ...partial } });

  return (
    <>
      <EditorCard title="Contact & Socials" description="Email, profile links and the footer copy.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Email" value={contact.email} onChange={(v) => set({ email: v })} />
          <TextField label="Website URL" value={contact.website} onChange={(v) => set({ website: v })} />
          <TextField label="GitHub URL" value={contact.github} onChange={(v) => set({ github: v })} />
          <TextField label="LinkedIn URL" value={contact.linkedin} onChange={(v) => set({ linkedin: v })} />
          <TextField
            label="Footer heading"
            value={contact.footerHeading}
            onChange={(v) => set({ footerHeading: v })}
            className="sm:col-span-2"
            hint="The last two words are rendered with the cyan→violet gradient."
          />
          <TextField label="Copyright line" value={contact.copyright} onChange={(v) => set({ copyright: v })} className="sm:col-span-2" />
        </div>
      </EditorCard>

      <EditorCard title="Appearance" description="How heavy the 3D hero scene renders. Lower settings help low-end GPUs.">
        <SelectField
          label="3D intensity"
          value={data.appearance.intensity3d}
          options={INTENSITIES}
          onChange={(v) => patch({ appearance: { intensity3d: v as Intensity } })}
        />
        <ul className="font-mono space-y-1 text-[11px] text-muted/80">
          <li>High — full particle field + orbit labels, DPR up to 2</li>
          <li>Balanced — lighter particles, DPR up to 1.75</li>
          <li>Low — no particles/labels, DPR up to 1.25</li>
        </ul>
      </EditorCard>
    </>
  );
}
