import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Select, SelectGroup, SelectItem } from "@/registry/ui/select";
import { BANK_GROUPS } from "./banks";

/* From the product's translation files: the field's own words, then the form's strings. */
const fieldWords: Partial<FieldText> = { required: "(obligatoire)", optional: "(facultatif)", errorPrefix: "Erreur :" };
const groupLabels: Record<string, string> = {
  "Commercial banks": "Banques commerciales",
  "Microfinance banks": "Banques de microfinance",
  "Cooperative banks": "Banques coopératives",
};

export function PensionBankInFrench() {
  return (
    <FieldTextProvider text={fieldWords}>
      <div lang="fr" className="grid gap-24">
        <Select
          label="Banque sur laquelle votre pension est versée chaque mois"
          hint="Le compte doit être à votre nom et ouvert dans une banque au Rwanda"
          required
          placeholder="Sélectionnez une banque"
          name="bank"
          error="Sélectionnez la banque sur laquelle votre pension doit être versée"
        >
          {BANK_GROUPS.map((g) => (
            <SelectGroup key={g.label} label={groupLabels[g.label]}>
              {g.banks.map((b) => (
                <SelectItem key={b.value} value={b.value}>
                  {b.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </Select>
      </div>
    </FieldTextProvider>
  );
}
