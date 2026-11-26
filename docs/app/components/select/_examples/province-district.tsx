"use client";

import * as React from "react";
import { Fieldset } from "@/registry/ui/field";
import { Select, SelectItem } from "@/registry/ui/select";
import { DISTRICTS_BY_PROVINCE, PROVINCES, type Province } from "./places";

export function ProvinceAndDistrict() {
  const [province, setProvince] = React.useState<Province | "">("");
  const [district, setDistrict] = React.useState("");
  const districts = province ? DISTRICTS_BY_PROVINCE[province] : [];

  return (
    <Fieldset legend="Where do you live?" hint="Select your province first, then your district" required>
      <div className="grid gap-16 sm:grid-cols-2">
        <Select
          label="Province"
          placeholder="Select a province"
          name="province"
          autoComplete="address-level1"
          value={province}
          onChange={(event) => {
            setProvince(event.target.value as Province);
            // A new province empties the district: the old one is not in the new list.
            setDistrict("");
          }}
        >
          {PROVINCES.map((p) => (
            <SelectItem key={p.value} value={p.value}>
              {p.label}
            </SelectItem>
          ))}
        </Select>
        <Select
          label="District"
          disabled={!province}
          placeholder="Select a district"
          name="district"
          autoComplete="address-level2"
          value={district}
          onChange={(event) => setDistrict(event.target.value)}
        >
          {districts.map((d) => (
            <SelectItem key={d} value={d}>
              {d}
            </SelectItem>
          ))}
        </Select>
      </div>
    </Fieldset>
  );
}
