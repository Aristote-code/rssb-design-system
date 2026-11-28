"use client";

import * as React from "react";
import { Fieldset } from "@/registry/ui/field";
import { Combobox } from "@/registry/ui/combobox";
import { DISTRICT_OPTIONS, sectorOptions } from "./places";

export function DistrictThenSector() {
  const [district, setDistrict] = React.useState("");
  const [sector, setSector] = React.useState("");

  return (
    <Fieldset legend="Where do you live?" hint="Choose your district first, then your sector" required>
      <div className="grid gap-16 sm:grid-cols-2">
        <Combobox
          label="District"
          placeholder="Search districts"
          name="district"
          options={DISTRICT_OPTIONS}
          value={district}
          onValueChange={(next) => {
            setDistrict(next);
            // A new district empties the sector: the old one is not in the new list.
            setSector("");
          }}
        />
        <Combobox
          label="Sector"
          disabled={!district}
          placeholder={district ? `Search sectors in ${district}` : "Search sectors"}
          name="sector"
          options={sectorOptions(district)}
          value={sector}
          onValueChange={setSector}
        />
      </div>
    </Fieldset>
  );
}
