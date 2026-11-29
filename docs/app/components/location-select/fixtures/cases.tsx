"use client";

import * as React from "react";
import { LocationSelect, type LocationValue } from "@/registry/ui/location-select";
import { RWANDA_SAMPLE } from "../_examples/rwanda-sample";

export function LocationCases() {
  const [value, setValue] = React.useState<LocationValue>({});
  return (
    <>
      <form data-case="empty" onSubmit={(e) => e.preventDefault()}>
        <LocationSelect legend="Where do you live?" required name="home" data={RWANDA_SAMPLE} value={value} onValueChange={setValue} />
        <output data-part="value">{JSON.stringify(value)}</output>
      </form>
      <div data-case="filled">
        <LocationSelect legend="Filled" data={RWANDA_SAMPLE} defaultValue={{ province: "kigali", district: "gasabo", sector: "kimironko", cell: "bibare", village: "imena" }} />
      </div>
      <div data-case="error">
        <LocationSelect legend="Workplace" depth="sector" required data={RWANDA_SAMPLE} defaultValue={{ province: "kigali", district: "nyarugenge" }} error="Choose the sector of the workplace" invalidLevels={{ sector: true }} />
      </div>
      <div data-case="rw" lang="rw">
        <LocationSelect legend="Utuye he?" depth="district" language="rw" data={RWANDA_SAMPLE} defaultValue={{ province: "northern" }} text={{ label: { province: "Intara", district: "Akarere" } }} />
      </div>
    </>
  );
}
