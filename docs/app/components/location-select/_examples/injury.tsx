"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { LocationSelect, type LocationValue } from "@/registry/ui/location-select";
import { Textarea } from "@/registry/ui/textarea";
import { RWANDA_SAMPLE } from "./rwanda-sample";

export function InjuryPlace() {
  const [place, setPlace] = React.useState<LocationValue>({});
  const [error, setError] = React.useState<string>();
  return (
    <form
      noValidate
      className="flex flex-col gap-24"
      onSubmit={(e) => {
        e.preventDefault();
        setError(place.sector ? undefined : place.district ? "Choose the sector where the accident happened" : "Choose the province and district where the accident happened");
      }}
    >
      <LocationSelect
        legend="Where did the accident happen?"
        depth="cell"
        required
        data={RWANDA_SAMPLE}
        value={place}
        onValueChange={setPlace}
        error={error}
        invalidLevels={error ? { sector: !place.sector, district: !place.district, province: !place.province } : undefined}
      />
      <Textarea label="What was the employee doing?" rows={3} />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}
