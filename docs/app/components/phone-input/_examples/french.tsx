"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function FrenchPhone() {
  return (
    <PhoneInput
      label="Numéro de téléphone mobile"
      hint="Nous envoyons les avis de paiement par SMS"
      text={{
        countryCode: (c) => `Indicatif du pays : ${c}`,
        countries: "Indicatifs des pays",
        errorLength: (c, ex) => `Saisissez un numéro de ${c.length[0]} chiffres après +${c.dial}, par exemple ${ex}`,
      }}
      name="telephone"
    />
  );
}
