import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

const fr: Partial<FieldText> = { required: "(obligatoire)", optional: "(facultatif)", errorPrefix: "Erreur :" };
const rw: Partial<FieldText> = { required: "(birakenewe)", optional: "(si ngombwa)", errorPrefix: "Ikosa:" };

export function EmployeeContribution() {
  return (
    <div className="grid gap-24">
      <FieldTextProvider text={fr}>
        <div lang="fr" className="grid gap-24">
          <Input
            label="Numéro d'identification fiscale (NIF) de l'employeur"
            hint="Les 9 chiffres inscrits sur le certificat d'immatriculation délivré par le RDB"
            required
            name="employerTin"
            inputMode="numeric"
          />
          <Input
            label="Montant mensuel de la cotisation de l'employé en RWF"
            error="Saisissez un montant d'au moins 1 000 RWF"
            required
            name="amount"
            inputMode="numeric"
            trailingText="RWF"
            defaultValue="500"
          />
        </div>
      </FieldTextProvider>
      <FieldTextProvider text={rw}>
        <div lang="rw">
          <Input label="Umusanzu w'inyongera ku bushake wa buri kwezi mu mafaranga y'u Rwanda (RWF)" name="voluntaryAmount" inputMode="numeric" trailingText="RWF" />
        </div>
      </FieldTextProvider>
    </div>
  );
}
