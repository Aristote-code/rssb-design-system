"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function FrenchAmount() {
  return (
    <AmountInput
      label="Montant de la cotisation mensuelle en RWF"
      hint="Le montant indiqué sur votre bulletin de paie"
      defaultValue={1250000}
      text={{ groupSeparator: "\u202f", decimalSeparator: ",", errorMin: (min) => `Saisissez un montant d'au moins ${min}`, errorMax: (max) => `Saisissez un montant d'au plus ${max}` }}
      name="montant"
    />
  );
}
