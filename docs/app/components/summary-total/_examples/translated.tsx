import { SummaryTotal } from "@/registry/ui/summary-total";

export function FrenchComputation() {
  return (
    <SummaryTotal
      lang="fr"
      variant="highlight"
      title="Calcul de la prestation"
      items={[
        { label: "Pension mensuelle", value: "380 000 RWF" },
        { label: "Arriérés de pension (deux mois de retard)", value: "60 000 RWF" },
        { label: "Impôt sur le revenu", value: "27 700 RWF", deduction: true },
      ]}
      label="Total à payer au bénéficiaire"
      value="412 300 RWF"
      text={{ minus: "moins" }}
    />
  );
}
