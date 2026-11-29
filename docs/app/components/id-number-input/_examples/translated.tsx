"use client";

import { IdNumberInput, type IdNumberTextInput } from "@/registry/ui/id-number-input";

const rw: IdNumberTextInput = {
  label: { "national-id": "Nimero y'indangamuntu" },
  hint: { "national-id": "Imibare 16 iri ku ndangamuntu, nka 1 1990 8 0012345 0 12" },
  length: (_kind, n) => `Nimero y'indangamuntu igomba kuba imibare 16. Wanditse ${n}`,
};

export function NationalIdRw() {
  return (
    <div lang="rw">
      <IdNumberInput required text={rw} defaultValue="11990800123450" error={rw.length?.("national-id", 14)} />
    </div>
  );
}
