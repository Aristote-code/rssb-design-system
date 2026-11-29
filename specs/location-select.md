# Location select: rules for agents

A Rwandan address as Province, District, Sector, Cell and Village, each chosen from the level above. Facts (props, values, tokens) are in [location-select.spec.json](location-select.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/location-select.tsx` to `components/ui/location-select.tsx` unchanged (beside `select.tsx`, `combobox.tsx`, `field.tsx` and the Icon files), then:

```tsx
"use client";
import { LocationSelect, type LocationNode } from "@/components/ui/location-select";

export function HomeAddress({ places }: { places: LocationNode[] }) {
  return <LocationSelect legend="Where do you live?" hint="As on your National ID" required name="home" data={places} />;
}
```

## Rules

1. **For a Rwandan address,** on registration, claims, injury reports and employer details. Never five Selects or Comboboxes of your own: the component enables each level when its parent is chosen and empties the levels under a change.
2. **The places are data.** Pass the service's reference data (provinces with their districts, sectors, cells and villages) as `data`. Never type the list into a screen; the docs' list is a sample.
3. **Ask only as deep as the service needs** with `depth`: `sector` for most forms, `cell` or `village` where an inspector or a community health worker must find the place, `district` for a filter.
4. **One question, one error.** The `legend` is the question ("Where do you live?"); the group's `error` says what to choose ("Choose the sector where you live") and `invalidLevels` marks the level to fix.
5. **Names in the person's language** with `language` (`en`, `rw`, `fr`); the labels, placeholders and hints come from `text`.
6. **Never pre-fill a level people have not chosen,** except from a record they already gave (their profile), passed as `value` or `defaultValue`.
7. **An address outside Rwanda,** or a street and house number, is a set of [Inputs](input.md).

## Good examples

### Home address down to the village

```tsx
"use client";
import { LocationSelect, type LocationNode } from "@/components/ui/location-select";

export function HomeAddress({ places }: { places: LocationNode[] }) {
  return <LocationSelect legend="Where do you live?" hint="As on your National ID" required name="home" data={places} />;
}
```

### A workplace down to the sector, controlled

```tsx
"use client";
import * as React from "react";
import { LocationSelect, type LocationNode, type LocationValue } from "@/components/ui/location-select";

export function Workplace({ places }: { places: LocationNode[] }) {
  const [place, setPlace] = React.useState<LocationValue>({});
  return <LocationSelect legend="Where is the workplace?" depth="sector" required data={places} value={place} onValueChange={setPlace} />;
}
```

### The level to fix, after Continue

```tsx
"use client";
import { LocationSelect, type LocationNode } from "@/components/ui/location-select";

export function WithError({ places }: { places: LocationNode[] }) {
  return (
    <LocationSelect
      legend="Where do you live?"
      depth="sector"
      required
      data={places}
      defaultValue={{ province: "kigali", district: "nyarugenge" }}
      error="Choose the sector where you live"
      invalidLevels={{ sector: true }}
    />
  );
}
```

### In Kinyarwanda

```tsx
"use client";
import { LocationSelect, type LocationNode } from "@/components/ui/location-select";

export function LocationRw({ places }: { places: LocationNode[] }) {
  return (
    <LocationSelect
      lang="rw"
      legend="Utuye he?"
      required
      language="rw"
      data={places}
      text={{ label: { province: "Intara", district: "Akarere", sector: "Umurenge", cell: "Akagari", village: "Umudugudu" } }}
    />
  );
}
```

## Bad examples, with the fix

### A depth that does not exist

```tsx bad unknown-value
"use client";
import { LocationSelect, type LocationNode } from "@/components/ui/location-select";

export function Street({ places }: { places: LocationNode[] }) {
  return <LocationSelect legend="Address" depth="street" data={places} />;
}
```

Fix: `depth` is district, sector, cell or village; a street and house number are Inputs under it.

### Levels as props of their own

```tsx bad unknown-prop
"use client";
import { LocationSelect, type LocationNode } from "@/components/ui/location-select";

export function OwnLevels({ places }: { places: LocationNode[] }) {
  return <LocationSelect legend="Address" data={places} showCell={false} />;
}
```

Fix: `depth="sector"` stops at the sector; there are no per-level switches.

### Five hand-made selects (review only)

```tsx bad
"use client";
import { Combobox } from "@/components/ui/combobox";

export function HandMade({ districts }: { districts: { value: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-16">
      <Combobox label="District" options={districts} />
      <Combobox label="Sector" options={[]} />
    </div>
  );
}
```

Fix: use LocationSelect: it disables each level until its parent is chosen and empties the levels under a change.
