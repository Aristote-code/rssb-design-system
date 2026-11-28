# Combobox: rules for agents

A labelled field that picks a value from a list too long to scan, by typing to narrow it: a sector in a district, a bank, an employer from a server search. `ComboboxMultiple` picks several, each a removable Tag in the box. It reuses the [Select](select.md)'s panel and rows, with the WAI-ARIA APG editable combobox. Facts (props, values, tokens) of Combobox and ComboboxMultiple are in [combobox.spec.json](combobox.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/combobox.tsx` to `components/ui/combobox.tsx` unchanged (it needs `@radix-ui/react-popover`, `field.tsx`, `select.tsx`, `tag.tsx`, `spinner.tsx` and the Icon files), then:

```tsx
import { Combobox } from "@/components/ui/combobox";

const SECTORS = [
  { value: "gasabo/kacyiru", label: "Kacyiru" },
  { value: "gasabo/kimironko", label: "Kimironko" },
  { value: "gasabo/remera", label: "Remera" },
];

export function HomeSector() {
  return <Combobox label="Sector" hint="The sector in Gasabo where you live" required placeholder="Search sectors" name="sector" options={SECTORS} />;
}
```

## Which control

| Options | Use |
|---|---|
| 2 to 7 that people compare | RadioGroup |
| 8 to about 30 known, scannable | Select |
| Hundreds, or a list on a server | Combobox |
| Several values from a long list | ComboboxMultiple |
| Several values from a short list | CheckboxGroup |
| Free values, not from a list | TagInput |

## Rules

1. **Options are data:** `{ value, label, description?, group?, disabled? }`. `value` is unique and never empty. Give a `description` when two options can look alike (the district of a sector, the TIN of an employer, the member ID of a person); it is searched too.
2. **Label and placeholder.** The label is the thing (`"Sector"`); the placeholder is "Search" and what (`"Search sectors"`), from the translation files.
3. **Narrow with a first question** for a hierarchy (district, then sector). The dependent combobox empties when its parent changes and stays `disabled`, with a hint, until then.
4. **Server search:** `filter={false}`, fetch in `onQueryChange`, keep only the answer to the latest text, set `loading` while it comes, and say in `emptyMessage` how many letters start a search. A chosen value keeps its label after the options change.
5. **One value only accepts an option.** Text that matches none goes back to the chosen label when focus leaves; an emptied box clears the value. Never use a Combobox to collect free text: that is an Input or a TagInput.
6. **Several values:** `ComboboxMultiple`, whose value is a string array. Each value is an sm Tag in the box; the list stays open while people choose.
7. **Validate on submit** with noValidate on the form; the error says what to choose ("Select the sector you live in"); clear it once an option is chosen. Mark only optional fields (no `required` shows "(Optional)").
8. **Size by context:** md for forms, lg for mobile forms, sm only in pointer-first toolbars and filters.
9. **Never restyle.** `className` is layout only; the panel, rows, colours and type come from the component.

## Good examples

### District, then sector

```tsx
import { useState } from "react";
import { Combobox } from "@/components/ui/combobox";
import { Fieldset } from "@/components/ui/field";

type Option = { value: string; label: string; description?: string };

export function WhereYouLive({ districts, sectorsOf }: { districts: Option[]; sectorsOf: (district: string) => Option[] }) {
  const [district, setDistrict] = useState("");
  const [sector, setSector] = useState("");
  return (
    <Fieldset legend="Where do you live?" hint="Choose your district first, then your sector" required>
      <div className="grid gap-16 sm:grid-cols-2">
        <Combobox label="District" placeholder="Search districts" options={districts} value={district} onValueChange={(v) => { setDistrict(v); setSector(""); }} />
        <Combobox label="Sector" placeholder="Search sectors" disabled={!district} options={sectorsOf(district)} value={sector} onValueChange={setSector} />
      </div>
    </Fieldset>
  );
}
```

### Employer from the server

```tsx
import { useRef, useState } from "react";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";

export function EmployerLookup({ search }: { search: (q: string) => Promise<ComboboxOption[]> }) {
  const [options, setOptions] = useState<ComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const latest = useRef(0);
  return (
    <Combobox
      label="Employer"
      hint="Type the employer's name, TIN or RSSB employer number"
      required
      leadingIcon="building"
      placeholder="Search employers"
      options={options}
      filter={false}
      loading={loading}
      emptyMessage="Type at least 2 letters or 3 digits"
      onQueryChange={(q) => {
        const id = ++latest.current;
        if (q.trim().length < 2) return setOptions([]);
        setLoading(true);
        search(q).then((found) => {
          if (id !== latest.current) return;
          setOptions(found);
          setLoading(false);
        });
      }}
    />
  );
}
```

### Bank, in groups

```tsx
import { Combobox } from "@/components/ui/combobox";

const BANKS = [
  { value: "bk", label: "Bank of Kigali", group: "Commercial banks" },
  { value: "equity", label: "Equity Bank Rwanda", group: "Commercial banks" },
  { value: "urwego", label: "Urwego Bank", group: "Microfinance banks" },
];

export function PensionBank() {
  return <Combobox label="Bank" hint="The bank your pension is paid into" required leadingIcon="bank" placeholder="Search banks" name="bank" options={BANKS} />;
}
```

### Several districts

```tsx
import { useState } from "react";
import { ComboboxMultiple } from "@/components/ui/combobox";

export function DistrictsCovered({ districts }: { districts: { value: string; label: string }[] }) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <ComboboxMultiple
      label="Districts you cover"
      hint="Claims from these districts come to your queue"
      required
      placeholder="Search districts"
      name="districts"
      options={districts}
      value={value}
      onValueChange={setValue}
    />
  );
}
```

## Bad examples, with the fix

### Options as children and a prop that does not exist

```tsx bad unknown-prop
import { Combobox } from "@/components/ui/combobox";

export function Sector() {
  return <Combobox label="Sector" options={[]} items={["Kacyiru", "Remera"]} multiple />;
}
```

Fix: options are data in `options` (`{ value, label }`), and several values are `ComboboxMultiple`, not a `multiple` prop.

### A hand-built searchable list

```tsx bad raw-element arbitrary-length
export function Sector() {
  return (
    <div>
      <input placeholder="Search sectors" />
      <ul className="max-h-[240px] overflow-auto">
        <li>Kacyiru</li>
      </ul>
    </div>
  );
}
```

Fix: a Combobox already has the label, the combobox and listbox roles, the keyboard, the panel and the form value.

### A combobox for a short known list

```tsx bad
import { Combobox } from "@/components/ui/combobox";

export function Relationship() {
  return (
    <Combobox
      label="Relationship"
      placeholder="Search relationships"
      options={[
        { value: "spouse", label: "Spouse" },
        { value: "child", label: "Child" },
      ]}
    />
  );
}
```

Fix (review only): two to seven options are a RadioGroup; a known list people scan is a Select. Search only helps a long list.
