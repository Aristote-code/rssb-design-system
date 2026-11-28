"use client";
import { Slider } from "@/registry/ui/slider";

/* French: the words come from text, the longer label wraps. */
export function Translated() {
  return (
    <div lang="fr">
      <Slider
        label="Âge des personnes à charge"
        defaultValue={[0, 25]}
        min={0}
        max={30}
        input
        unit="ans"
        valueLabel="none"
        text={{ minimum: "Minimum", maximum: "Maximum", range: (a, b) => `${a} à ${b}` }}
        hideNecessity
      />
    </div>
  );
}
