import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Radio, RadioGroup } from "@/registry/ui/radio";

const rw: Partial<FieldText> = { required: "(birakenewe)", optional: "(si ngombwa)", errorPrefix: "Ikosa:" };
const fr: Partial<FieldText> = { required: "(obligatoire)", optional: "(facultatif)", errorPrefix: "Erreur :" };

export function PensionPaymentTranslated() {
  return (
    <div className="grid gap-32">
      <FieldTextProvider text={rw}>
        <div lang="rw">
          <RadioGroup legend="Ni gute wifuza guhabwa pansiyo yawe?" hint="Ushobora kubihindura nyuma muri porofayili yawe" name="pensionPaymentRw" required>
            <Radio value="bank" label="Kuri konti ya banki iri mu mazina yawe" />
            <Radio value="mtn" label="Kuri MTN Mobile Money" description="Nimero ya telefoni igomba kuba yanditse mu mazina yawe" />
            <Radio value="airtel" label="Kuri Airtel Money" />
          </RadioGroup>
        </div>
      </FieldTextProvider>
      <FieldTextProvider text={fr}>
        <div lang="fr">
          <RadioGroup
            legend="Comment souhaitez-vous recevoir votre pension ?"
            error="Sélectionnez la manière dont vous souhaitez recevoir votre pension"
            name="pensionPaymentFr"
            required
          >
            <Radio value="bank" label="Sur un compte bancaire ouvert à votre nom" />
            <Radio value="mtn" label="Par MTN Mobile Money" description="Le numéro de téléphone doit être enregistré à votre nom" />
            <Radio value="airtel" label="Par Airtel Money" />
          </RadioGroup>
        </div>
      </FieldTextProvider>
    </div>
  );
}
