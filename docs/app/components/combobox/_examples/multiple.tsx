"use client";

import * as React from "react";
import { ComboboxMultiple } from "@/registry/ui/combobox";
import { DISTRICT_OPTIONS } from "./places";

export function DistrictsCovered() {
  const [districts, setDistricts] = React.useState(["Gasabo", "Kicukiro"]);
  return (
    <ComboboxMultiple
      label="Districts you cover"
      hint="Claims from these districts come to your queue"
      required
      placeholder="Search districts"
      name="districts"
      options={DISTRICT_OPTIONS}
      value={districts}
      onValueChange={setDistricts}
    />
  );
}
