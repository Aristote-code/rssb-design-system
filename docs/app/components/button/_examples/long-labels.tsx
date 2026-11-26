import { Button } from "@/registry/ui/button";

const LABELS = [
  { lang: "en", language: "English", back: "Back", save: "Save draft", submit: "Submit claim" },
  { lang: "rw", language: "Kinyarwanda", back: "Subira inyuma", save: "Bika by'agateganyo", submit: "Ohereza ubusabe" },
  { lang: "fr", language: "Français", back: "Retour", save: "Enregistrer le brouillon", submit: "Soumettre la demande" },
];

export default function LongLabels() {
  return (
    <div className="flex w-full flex-col gap-24">
      {LABELS.map((l) => (
        <div key={l.lang} lang={l.lang} className="flex flex-col gap-8">
          <p className="text-caption-medium text-secondary">{l.language}</p>
          <div className="flex flex-col gap-8 sm:flex-row sm:flex-wrap">
            <Button variant="outline" className="w-full sm:w-auto">
              {l.back}
            </Button>
            <Button variant="secondary" className="w-full sm:w-auto">
              {l.save}
            </Button>
            <Button className="w-full sm:w-auto">{l.submit}</Button>
          </div>
        </div>
      ))}
    </div>
  );
}
