"use client";

import { MonthPicker } from "@/registry/ui/date-picker";

export function FrenchMonth() {
  return (
    <MonthPicker
      label="Période de cotisation"
      hint="Par exemple, 03/2026"
      text={{
        months: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
        monthsShort: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
        monthPlaceholder: "MM/AAAA",
        chooseMonth: "Choisir un mois",
        changeMonth: (m) => `Changer de mois, ${m}`,
        previousYear: "Année précédente",
        nextYear: "Année suivante",
        thisMonth: "Ce mois-ci",
        errorMonthFormat: "Saisissez le mois au format MM/AAAA, par exemple 03/2026",
        errorMonthNotReal: "Saisissez un mois réel : de 01 à 12",
      }}
      name="periode"
    />
  );
}
