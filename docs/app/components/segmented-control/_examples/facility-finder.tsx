"use client";

import * as React from "react";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

const FACILITIES = [
  { name: "CHUK, Nyarugenge", kind: "hospital" },
  { name: "King Faisal Hospital, Gasabo", kind: "hospital" },
  { name: "Kimironko Health Centre", kind: "centre" },
  { name: "Remera Health Centre", kind: "centre" },
  { name: "Pharmacie Conseil, Kicukiro", kind: "pharmacy" },
];

export function FacilityFinder() {
  const [kind, setKind] = React.useState("hospital");
  const shown = FACILITIES.filter((f) => f.kind === kind);
  return (
    <div className="grid gap-16">
      <SegmentedControl aria-label="Type of facility" value={kind} onValueChange={setKind} className="w-full">
        <SegmentedControlItem value="hospital">Hospitals</SegmentedControlItem>
        <SegmentedControlItem value="centre">Health centres</SegmentedControlItem>
        <SegmentedControlItem value="pharmacy">Pharmacies</SegmentedControlItem>
      </SegmentedControl>
      <p role="status" className="m-0 text-caption-regular text-muted">{`${shown.length} near you`}</p>
      <ul className="m-0 grid list-none gap-8 p-0">
        {shown.map((f) => (
          <li key={f.name} className="text-primary">
            {f.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
