"use client";

import { LocationSelect } from "@/registry/ui/location-select";
import { RWANDA_SAMPLE } from "./rwanda-sample";

export function LocationFr() {
  return (
    <div lang="fr">
      <LocationSelect
        legend="Adresse de l'entreprise"
        depth="sector"
        required
        language="fr"
        data={RWANDA_SAMPLE}
        defaultValue={{ province: "southern", district: "huye" }}
        text={{
          label: { province: "Province", district: "District", sector: "Secteur", cell: "Cellule", village: "Village" },
          placeholder: { province: "Choisir une province", district: "Rechercher un district", sector: "Rechercher un secteur", cell: "Rechercher une cellule", village: "Rechercher un village" },
          chooseFirst: (parent) => `Choisissez d'abord le ${parent.toLowerCase()}`,
          none: (level, parent) => `Aucun ${level.toLowerCase()} pour ${parent}`,
        }}
      />
    </div>
  );
}
