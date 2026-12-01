"use client";

import { SlotPicker } from "@/registry/ui/slot-picker";
import { sampleSlots, useTomorrow, weekend } from "./slots";

export function SlotPickerFr() {
  const min = useTomorrow();
  return (
    <div lang="fr">
      <SlotPicker
        legend="Quand pouvez-vous venir ?"
        hint="Chaque rendez-vous dure 30 minutes"
        required
        getSlots={sampleSlots}
        min={min}
        isDateUnavailable={weekend}
        text={{ dateLabel: "Date du rendez-vous", timeLegend: (day) => `Heure le ${day}`, free: (f, t) => `${f} créneaux libres sur ${t}`, chooseDate: "Choisissez une date pour voir les heures" }}
        calendarText={{
          months: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
          weekdays: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
          weekdaysShort: ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"],
          previousMonth: "Mois précédent",
          nextMonth: "Mois suivant",
        }}
      />
    </div>
  );
}
