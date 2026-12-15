"use client";

import { SelectionBar } from "@/registry/ui/selection-bar";

/** The words from the translation files: the count, Clear selection and More in French. */
export function FrenchBar() {
  return (
    <div lang="fr">
      <SelectionBar
        position="static"
        label="Demandes sélectionnées"
        count={3}
        onClear={() => {}}
        text={{ selected: (n) => `${n} sélectionnée${n > 1 ? "s" : ""}`, clear: "Effacer la sélection", more: "Plus" }}
        actions={[
          { id: "assign", label: "M'attribuer", icon: "user-add" },
          { id: "export", label: "Exporter", icon: "export" },
        ]}
        more={[{ label: "Modifier", items: [{ id: "status", label: "Statut", icon: "status-info" }] }]}
      />
    </div>
  );
}
