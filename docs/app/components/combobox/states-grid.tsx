"use client";

import { Combobox } from "@/registry/ui/combobox";
import { sectorOptions } from "./_examples/places";

const SECTORS = sectorOptions("Huye");
const CELLS: { name: string; props: Partial<React.ComponentProps<typeof Combobox>>; force?: "hover" | "focus" }[] = [
  { name: "Default (placeholder)", props: {} },
  { name: "Filled", props: { defaultValue: "Huye/Tumba" } },
  { name: "Hover", props: { defaultValue: "Huye/Tumba" }, force: "hover" },
  { name: "Focus", props: { defaultValue: "Huye/Tumba" }, force: "focus" },
  { name: "Error", props: { error: "Select the sector you live in" } },
  { name: "Disabled", props: { defaultValue: "Huye/Tumba", disabled: true } },
];

/** Docs only: every state of a Combobox side by side, hover and focus drawn statically (states.css). */
export function StatesGrid() {
  return (
    <div className="grid gap-24 sm:grid-cols-2">
      {CELLS.map((c) => (
        <div key={c.name} data-force-field={c.force} className="grid min-w-0 content-start gap-8">
          <p className="text-caption-bold text-muted">{c.name}</p>
          <Combobox label="Sector" required placeholder="Search sectors" options={SECTORS} {...c.props} />
        </div>
      ))}
    </div>
  );
}
