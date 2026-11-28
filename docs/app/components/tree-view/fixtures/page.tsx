"use client";
import { TreeView, type TreeItem } from "@/registry/ui/tree-view";

const areas: TreeItem[] = [
  {
    id: "kigali",
    label: "Kigali City",
    description: "3 districts",
    icon: "location",
    children: [
      { id: "gasabo", label: "Gasabo", children: [{ id: "kacyiru", label: "Kacyiru", children: [{ id: "kamatamu", label: "Kamatamu" }, { id: "kibaza", label: "Kibaza" }] }, { id: "remera", label: "Remera" }] },
      { id: "kicukiro", label: "Kicukiro" },
      { id: "nyarugenge", label: "Nyarugenge", disabled: true },
    ],
  },
  { id: "north", label: "Northern Province", children: [{ id: "musanze", label: "Musanze" }] },
  { id: "south", label: "Southern Province", children: [{ id: "huye", label: "Huye" }] },
];
const lazy: TreeItem[] = [
  { id: "ok", label: "Loads", hasChildren: true },
  { id: "bad", label: "Fails", hasChildren: true },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Test fixture (not in the nav, not indexed): multiple, single, none, lazy and sizes, one per [data-case] cell, for tests/tree-view.test.mjs. */
export default function TreeViewFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Tree view fixtures</h1>
      <div data-case="multiple">
        <TreeView label="Areas" items={areas} selectionMode="multiple" defaultExpanded={["kigali", "gasabo"]} />
      </div>
      <div data-case="single">
        <TreeView label="Branch" items={areas} selectionMode="single" defaultSelected={["kicukiro"]} defaultExpanded={["kigali"]} />
      </div>
      <div data-case="none">
        <TreeView label="Browse" items={areas} />
      </div>
      <div data-case="lazy">
        <TreeView
          label="Lazy"
          items={lazy}
          selectionMode="multiple"
          defaultSelected={["ok"]}
          onLoadChildren={async (item) => {
            await wait(600);
            if (item.id === "bad") throw new Error("offline");
            return [{ id: "ok/a", label: "Child A" }, { id: "ok/b", label: "Child B" }];
          }}
        />
      </div>
      <div data-case="sizes" className="flex flex-col gap-16">
        <TreeView label="Small" size="sm" items={areas} />
        <TreeView label="Medium" items={areas} />
      </div>
      <div data-case="fr" lang="fr">
        <TreeView label="Zones couvertes" items={[{ id: "ouest", label: "Province de l'Ouest", description: "7 districts", children: [{ id: "karongi", label: "Karongi" }] }]} defaultExpanded={["ouest"]} selectionMode="multiple" />
      </div>
    </main>
  );
}
