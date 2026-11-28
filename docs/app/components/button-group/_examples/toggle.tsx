"use client";

import * as React from "react";
import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

/* Health facility finder: filters that stay on until pressed again (aria-pressed). Several can be on. */
export function FacilityFilters() {
  const [on, setOn] = React.useState<Record<string, boolean>>({ open: true, cbhi: false, pharmacy: false });
  const toggle = (k: string) => setOn((prev) => ({ ...prev, [k]: !prev[k] }));
  return (
    <ButtonGroup size="sm" aria-label="Show facilities that are">
      <ButtonGroupItem pressed={on.open} onClick={() => toggle("open")}>
        Open now
      </ButtonGroupItem>
      <ButtonGroupItem pressed={on.cbhi} onClick={() => toggle("cbhi")}>
        CBHI
      </ButtonGroupItem>
      <ButtonGroupItem pressed={on.pharmacy} onClick={() => toggle("pharmacy")}>
        Pharmacy
      </ButtonGroupItem>
    </ButtonGroup>
  );
}
