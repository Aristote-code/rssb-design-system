import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";

export function ConfirmationFr() {
  return (
    <div lang="fr">
      <Confirmation
        titleAs="h2"
        title="Déclaration de novembre envoyée"
        description="Umucyo Builders Ltd a déclaré 40 employés et 4 812 000 RWF de cotisations."
        reference="DCL-2026-11-00418"
        text={{ reference: "Numéro de référence", nextSteps: "Prochaines étapes", copy: "Copier", copied: "Copié" }}
        nextSteps={["Payez 4 812 000 RWF avant le 15 décembre 2026 pour éviter une pénalité.", "Nous envoyons le reçu dès que le paiement est reçu."]}
        actions={
          <Button asChild>
            <a href="#payer">Payer les cotisations</a>
          </Button>
        }
      />
    </div>
  );
}
