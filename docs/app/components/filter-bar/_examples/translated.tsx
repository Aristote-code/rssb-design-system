"use client";

import * as React from "react";
import { FilterBar, FilterMenu, type FilterOption } from "@/registry/ui/filter-bar";

const STATUTS: FilterOption[] = [
  { value: "pending", label: "En attente" },
  { value: "review", label: "En cours d'examen" },
  { value: "changes", label: "Modifications demandées" },
  { value: "approved", label: "Approuvée" },
];

export function FiltersInFrench() {
  const [status, setStatus] = React.useState(["review"]);
  return (
    <div lang="fr">
      <FilterBar
        label="Filtrer les demandes"
        activeFilters={status.map((v) => ({ key: v, label: `Statut : ${STATUTS.find((s) => s.value === v)?.label}`, onRemove: () => setStatus((s) => s.filter((x) => x !== v)) }))}
        onClearAll={() => setStatus([])}
        text={{
          active: "Filtres actifs",
          clearAll: "Tout effacer",
          clear: "Effacer",
          more: "Plus de filtres",
          apply: "Appliquer",
          trigger: (label, n) => (n > 0 ? `${label} (${n})` : label),
          count: (n) => (n === 0 ? "Aucun filtre" : n === 1 ? "1 filtre actif" : `${n} filtres actifs`),
        }}
      >
        <FilterMenu label="Statut de la demande" options={STATUTS} value={status} onValueChange={setStatus} />
      </FilterBar>
    </div>
  );
}
