import { IdNumberInput } from "@/registry/ui/id-number-input";

export function EmployerNumberFr() {
  return (
    <div lang="fr">
      <IdNumberInput
        kind="employer-number"
        required
        label="Numéro d'employeur"
        hint="8 chiffres, sur votre lettre d'enregistrement, comme 1002 3456"
        defaultValue="10023456"
      />
    </div>
  );
}
