"use client";

import { LocationSelect } from "@/registry/ui/location-select";
import { RWANDA_SAMPLE } from "./rwanda-sample";

export function LocationRw() {
  return (
    <div lang="rw">
      <LocationSelect
        legend="Utuye he?"
        hint="Nk'uko biri ku ndangamuntu yawe"
        required
        language="rw"
        data={RWANDA_SAMPLE}
        defaultValue={{ province: "kigali" }}
        text={{
          label: { province: "Intara", district: "Akarere", sector: "Umurenge", cell: "Akagari", village: "Umudugudu" },
          placeholder: { province: "Hitamo intara", district: "Shakisha akarere", sector: "Shakisha umurenge", cell: "Shakisha akagari", village: "Shakisha umudugudu" },
          chooseFirst: (parent) => `Banza uhitemo ${parent.toLowerCase()}`,
          none: (_level, parent) => `Nta bibonetse muri ${parent}`,
        }}
      />
    </div>
  );
}
