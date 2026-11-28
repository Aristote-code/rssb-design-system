import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";

/* French runs longer: the title and description wrap in their column, and the fields keep two thirds of the width. */
export function BankAccountFrench() {
  return (
    <div lang="fr">
      <FormSection title="Compte bancaire pour le versement de la pension" description="Le compte doit être à votre nom. Nous y versons votre pension le 25 de chaque mois.">
        <Input label="Nom de la banque" name="bankName" required />
        <Input label="Numéro de compte" name="accountNumber" inputMode="numeric" spellCheck={false} required />
      </FormSection>
    </div>
  );
}
