"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function FrenchTime() {
  return (
    <TimeInput
      label="Heure de l'accident de travail"
      hint="Format 24 heures, par exemple 14:30"
      text={{
        errorFormat: "Saisissez l'heure au format HH:MM, par exemple 14:30",
        errorNotReal: "Saisissez une heure réelle : heures de 00 à 23, minutes de 00 à 59",
        errorBeforeMin: (min) => `Saisissez une heure à partir de ${min}`,
        errorAfterMax: (max) => `Saisissez une heure jusqu'à ${max}`,
      }}
      name="heure"
    />
  );
}
