import { Badge } from "@/registry/ui/badge";

const LANGUAGES = [
  { lang: "en", name: "English", paid: "Paid", review: "In review", overdue: "Overdue" },
  { lang: "rw", name: "Kinyarwanda", paid: "Byishyuwe", review: "Birimo gusuzumwa", overdue: "Byarengeje igihe" },
  { lang: "fr", name: "Français", paid: "Payé", review: "En cours d'examen", overdue: "En retard de paiement" },
];

export function StatusesInThreeLanguages() {
  return (
    <dl className="grid gap-16">
      {LANGUAGES.map((l) => (
        <div key={l.lang} className="grid gap-8">
          <dt className="text-caption-medium text-secondary">{l.name}</dt>
          <dd lang={l.lang} className="flex flex-wrap items-center gap-8">
            <Badge variant="success">
              {l.paid}
            </Badge>
            <Badge variant="primary" showIcon>
              {l.review}
            </Badge>
            <Badge variant="error">
              {l.overdue}
            </Badge>
          </dd>
        </div>
      ))}
    </dl>
  );
}
