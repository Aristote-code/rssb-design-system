"use client";

import { SlotPicker } from "@/registry/ui/slot-picker";
import { sampleSlots, tomorrow, weekend } from "./slots";

export function SlotPickerRw() {
  return (
    <div lang="rw">
      <SlotPicker
        legend="Ni ryari wazaza?"
        hint="Isuzuma rimara iminota 30"
        required
        getSlots={sampleSlots}
        min={tomorrow()}
        isDateUnavailable={weekend}
        text={{ dateLabel: "Itariki y'isuzuma", timeLegend: (day) => `Isaha: ${day}`, free: (f, t) => `Amasaha ${f} kuri ${t} arahari`, chooseDate: "Banza uhitemo itariki urebe amasaha" }}
        calendarText={{
          months: ["Mutarama", "Gashyantare", "Werurwe", "Mata", "Gicurasi", "Kamena", "Nyakanga", "Kanama", "Nzeri", "Ukwakira", "Ugushyingo", "Ukuboza"],
          weekdays: ["Ku cyumweru", "Kuwa mbere", "Kuwa kabiri", "Kuwa gatatu", "Kuwa kane", "Kuwa gatanu", "Kuwa gatandatu"],
          weekdaysShort: ["Cyu", "Mbe", "Kab", "Gtu", "Kan", "Gnu", "Gnd"],
          previousMonth: "Ukwezi gushize",
          nextMonth: "Ukwezi gutaha",
        }}
      />
    </div>
  );
}
