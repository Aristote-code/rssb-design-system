"use client";
import { TreeView, type TreeItem } from "@/registry/ui/tree-view";

const provinces: TreeItem[] = [
  "Kigali City",
  "Northern Province",
  "Southern Province",
].map((p) => ({ id: p, label: p, hasChildren: true, icon: "location" }));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* hasChildren: the districts load on first open (a second here); Northern Province fails, with Try again. */
export function Lazy() {
  let tries = 0;
  return (
    <div className="rounded-lg border border-default bg-surface p-8">
      <TreeView
        label="Areas"
        items={provinces}
        selectionMode="multiple"
        onLoadChildren={async (item) => {
          await wait(1000);
          if (item.id === "Northern Province" && tries++ === 0)
            throw new Error("offline");
          return ["One", "Two", "Three"].map((n) => ({
            id: `${item.id}/${n}`,
            label: `${item.label.split(" ")[0]} district ${n.toLowerCase()}`,
          }));
        }}
        text={{
          loading: (p) => `Loading districts in ${p}`,
          loadError: (p) => `Could not load the districts in ${p}`,
        }}
      />
    </div>
  );
}
