"use client";
import { TreeView, type TreeItem } from "@/registry/ui/tree-view";

const items: TreeItem[] = [
  {
    id: "ouest",
    label: "Province de l'Ouest",
    description: "7 districts",
    icon: "location",
    children: [
      "Karongi",
      "Ngororero",
      "Nyabihu",
      "Nyamasheke",
      "Rubavu",
      "Rusizi",
      "Rutsiro",
    ].map((d) => ({ id: d, label: d })),
  },
];

/* French: the area names stay as they are, the words come from text. */
export function Translated() {
  return (
    <div lang="fr">
      <div className="rounded-lg border border-default bg-surface p-8">
        <TreeView
          label="Zones couvertes"
          items={items}
          selectionMode="multiple"
          defaultExpanded={["ouest"]}
          text={{
            loading: (p) => `Chargement des zones de ${p}`,
            loadError: (p) => `Impossible de charger les zones de ${p}`,
            retry: "Réessayer",
            empty: "Aucune zone",
          }}
        />
      </div>
    </div>
  );
}
