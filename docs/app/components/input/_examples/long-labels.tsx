import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

/* The field's own words, from the translation files. Kept outside the component so the provider
   does not re-render its fields on every render. */
const rw: Partial<FieldText> = { required: "(birakenewe)", optional: "(si ngombwa)", errorPrefix: "Ikosa:" };
const fr: Partial<FieldText> = { required: "(obligatoire)", optional: "(facultatif)", errorPrefix: "Erreur :" };

/* Labels, hints and errors wrap; the box keeps its height. Mobile forms use lg. */
export function LongLabelsOnAPhone() {
  return (
    <div className="grid gap-24">
      <FieldTextProvider text={rw}>
        <div lang="rw" className="grid gap-24">
          <Input
            size="lg"
            label="Nimero y'indangamuntu y'umunyamuryango"
            hint="Imibare 16 iri ku ndangamuntu yawe"
            error="Andika imibare 16 yose iri ku ndangamuntu yawe"
            required
            name="nationalId"
            inputMode="numeric"
            spellCheck={false}
            defaultValue="119858012345"
          />
          <Input
            size="lg"
            label="Umusanzu w'inyongera ku bushake wa buri kwezi mu mafaranga y'u Rwanda (RWF)"
            name="voluntaryAmount"
            inputMode="numeric"
            trailingText="RWF"
          />
        </div>
      </FieldTextProvider>
      <FieldTextProvider text={fr}>
        <div lang="fr" className="grid gap-24">
          <Input
            size="lg"
            label="Numéro d'identification fiscale (NIF) de l'employeur"
            hint="Les 9 chiffres inscrits sur le certificat d'immatriculation délivré par le RDB"
            required
            name="employerTin"
            inputMode="numeric"
            spellCheck={false}
          />
          <Input
            size="lg"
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
    </div>
  );
}
