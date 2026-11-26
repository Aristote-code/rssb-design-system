import { ErrorSummary } from "@/registry/ui/error-summary";
import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

const fr: Partial<FieldText> = { required: "(obligatoire)", optional: "(facultatif)", errorPrefix: "Erreur :", errorSummaryTitle: "Il y a un problème" };

/* French runs longer than English: drawn about a phone's width, every line wraps and nothing is cut. */
export function LongMessagesOnAPhone() {
  return (
    <FieldTextProvider text={fr}>
      <div lang="fr" className="grid gap-24">
        <ErrorSummary
          errors={[
            {
              target: "long-salary",
              message: "Le salaire brut mensuel de l'employé doit être indiqué en francs rwandais, sans espaces ni virgules",
            },
            {
              target: "long-id",
              message: "Le numéro de la carte d'identité nationale de l'employé doit comporter 16 chiffres, sans espaces",
            },
          ]}
        />
        <Input
          id="long-salary"
          label="Salaire brut mensuel de l'employé en RWF"
          error="Le salaire brut mensuel de l'employé doit être indiqué en francs rwandais, sans espaces ni virgules"
          required
          name="grossSalary"
          inputMode="numeric"
          trailingText="RWF"
          defaultValue="350 000,50"
        />
        <Input
          id="long-id"
          label="Numéro de la carte d'identité nationale de l'employé"
          hint="Les 16 chiffres de sa carte d'identité"
          error="Le numéro de la carte d'identité nationale de l'employé doit comporter 16 chiffres, sans espaces"
          required
          name="employeeNationalId"
          inputMode="numeric"
          spellCheck={false}
          defaultValue="1 1985 8 0123456"
        />
      </div>
    </FieldTextProvider>
  );
}
