import { usePortfolio } from "../../context/PortfolioContext";
import { EditorCard, ImageUploadButton, TextAreaField, TextField, ToggleField } from "./fields";

export default function HeroEditor() {
  const { data, patch } = usePortfolio();
  const hero = data.hero;
  const set = (partial: Partial<typeof hero>) => patch({ hero: { ...hero, ...partial } });

  return (
    <EditorCard title="Hero & Identity" description="The first screen visitors see — name, headline, availability and portrait.">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" value={hero.name} onChange={(v) => set({ name: v })} />
        <TextField label="Headline (big text)" value={hero.headline} onChange={(v) => set({ headline: v })} />
        <TextField label="Sub-headline" value={hero.subHeadline} onChange={(v) => set({ subHeadline: v })} className="sm:col-span-2" />
        <TextField
          label="Stack summary"
          value={hero.stackLine}
          onChange={(v) => set({ stackLine: v })}
          className="sm:col-span-2"
        />
      </div>
      <TextAreaField label="Bio" rows={3} value={hero.bio} onChange={(v) => set({ bio: v })} />
      <ToggleField
        label="Show availability pill"
        hint="The pulsing green status pill under the navbar."
        checked={hero.showAvailability}
        onChange={(v) => set({ showAvailability: v })}
      />
      <TextField
        label="Availability pill text"
        value={hero.availabilityText}
        onChange={(v) => set({ availabilityText: v })}
      />
      <div>
        <TextField
          label="Portrait image URL"
          value={hero.portraitImageUrl}
          onChange={(v) => set({ portraitImageUrl: v })}
          placeholder="/images/portrait.jpg or https://…"
          hint="Shown in the About section. Or upload a file — it is stored as base64 in the JSON."
        />
        <div className="mt-3 flex items-center gap-4">
          <ImageUploadButton onDataUrl={(url) => set({ portraitImageUrl: url })} />
          {hero.portraitImageUrl && (
            <img
              src={hero.portraitImageUrl}
              alt="Portrait preview"
              className="h-16 w-16 rounded-2xl border border-white/10 object-cover object-[50%_18%]"
            />
          )}
        </div>
      </div>
    </EditorCard>
  );
}
