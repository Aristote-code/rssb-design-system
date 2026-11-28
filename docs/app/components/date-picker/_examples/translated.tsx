"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function FrenchDate() {
  return (
    <DatePicker
      label="Date de naissance"
      hint="Par exemple, 27/03/1985"
      required
      max={new Date()}
      text={{
        months: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
        weekdays: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
        weekdaysShort: ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"],
        placeholder: "JJ/MM/AAAA",
        chooseDate: "Choisir une date",
        changeDate: (d) => `Changer la date, ${d}`,
        previousMonth: "Mois précédent",
        nextMonth: "Mois suivant",
        today: "Aujourd'hui",
        unavailable: "non disponible",
        errorFormat: "Saisissez la date au format JJ/MM/AAAA, par exemple 27/03/2026",
        errorNotReal: "Saisissez une date réelle : vérifiez le jour et le mois",
        errorAfterMax: (max) => `Saisissez une date antérieure ou égale au ${max}`,
      }}
    />
  );
}
