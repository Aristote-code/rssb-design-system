"use client";

import { Combobox, ComboboxMultiple } from "@/registry/ui/combobox";
import { FieldTextProvider } from "@/registry/ui/field";
import { BANK_OPTIONS } from "./banks";
import { DISTRICT_OPTIONS } from "./places";

const fr = {
  loading: "Recherche en cours",
  noResults: (q: string) => (q.trim() ? `Aucun résultat pour « ${q.trim()} »` : "Aucun résultat"),
  results: (n: number) => (n === 0 ? "Aucun résultat" : n === 1 ? "1 résultat" : `${n} résultats`),
  selected: "Sélectionnés",
  remove: (label: string) => `Retirer ${label}`,
  added: (label: string) => `${label} ajouté`,
  removed: (label: string) => `${label} retiré`,
};

export function BankInFrench() {
  return (
    <FieldTextProvider text={{ optional: "(Facultatif)", errorPrefix: "Erreur :" }}>
      <div lang="fr" className="grid gap-24">
        <Combobox
          label="Banque où votre pension est versée"
          hint="Tapez le nom de la banque ou de l'institution de microfinance"
          required
          placeholder="Rechercher une banque"
          options={BANK_OPTIONS}
          text={fr}
        />
        <ComboboxMultiple
          label="Districts couverts par vos succursales"
          placeholder="Rechercher un district"
          options={DISTRICT_OPTIONS}
          defaultValue={["Nyarugenge", "Musanze"]}
          text={fr}
        />
      </div>
    </FieldTextProvider>
  );
}
