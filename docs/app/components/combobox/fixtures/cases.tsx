"use client";

import * as React from "react";
import { Combobox, ComboboxMultiple, type ComboboxOption } from "@/registry/ui/combobox";

const SECTORS: ComboboxOption[] = [
  { value: "kacyiru", label: "Kacyiru", description: "Gasabo" },
  { value: "kimihurura", label: "Kimihurura", description: "Gasabo" },
  { value: "kimironko", label: "Kimironko", description: "Gasabo" },
  { value: "nduba", label: "Nduba", description: "Gasabo", disabled: true },
  { value: "remera", label: "Remera", description: "Gasabo" },
  { value: "nyamirambo", label: "Nyamirambo", description: "Nyarugenge" },
  { value: "kigali", label: "Kigali", description: "Nyarugenge" },
];
const GROUPED: ComboboxOption[] = [
  { value: "bk", label: "Bank of Kigali", group: "Commercial banks" },
  { value: "equity", label: "Equity Bank Rwanda", group: "Commercial banks" },
  { value: "urwego", label: "Urwego Bank", group: "Microfinance banks" },
];
const MANY: ComboboxOption[] = Array.from({ length: 40 }, (_, i) => ({ value: `f${i}`, label: `Health centre ${String(i + 1).padStart(2, "0")}` }));

function Single({ id, ...props }: { id: string } & Partial<React.ComponentProps<typeof Combobox>>) {
  const [value, setValue] = React.useState(props.defaultValue ?? "");
  return (
    <div data-case={id} className="grid w-full max-w-menu-max-width gap-8">
      <Combobox label="Sector" placeholder="Search sectors" options={SECTORS} required name="sector" {...props} defaultValue={undefined} value={value} onValueChange={setValue} />
      <output data-testid={`${id}-value`} className="text-caption-regular text-secondary">
        {value}
      </output>
    </div>
  );
}

function Server({ id }: { id: string }) {
  const [options, setOptions] = React.useState<ComboboxOption[]>([]);
  const [loading, setLoading] = React.useState(false);
  return (
    <div data-case={id} className="grid w-full max-w-menu-max-width gap-8">
      <Combobox
        label="Employer"
        placeholder="Search employers"
        options={options}
        filter={false}
        loading={loading}
        emptyMessage="Type at least 2 letters"
        onQueryChange={(q) => {
          if (q.length < 2) return setOptions([]);
          setLoading(true);
          setTimeout(() => {
            setOptions(q.toLowerCase().startsWith("ub") ? [{ value: "1", label: "Ubumwe Construction Ltd", description: "TIN 100 663 482" }] : []);
            setLoading(false);
          }, 400);
        }}
      />
    </div>
  );
}

function Multi({ id }: { id: string }) {
  const [values, setValues] = React.useState(["kacyiru"]);
  return (
    <div data-case={id} className="grid w-full max-w-menu-max-width gap-8">
      <ComboboxMultiple label="Sectors" placeholder="Search sectors" options={SECTORS} name="sectors" value={values} onValueChange={setValues} />
      <output data-testid={`${id}-value`} className="text-caption-regular text-secondary">
        {values.join(",")}
      </output>
    </div>
  );
}

export function ComboboxCases() {
  return (
    <div className="grid gap-32">
      <form data-testid="form" className="grid gap-32">
        <Single id="default" />
        <Single id="filled" defaultValue="remera" />
        <Multi id="multiple" />
      </form>
      <Single id="grouped" options={GROUPED} label="Bank" placeholder="Search banks" />
      <Single id="many" options={MANY} label="Health facility" placeholder="Search health facilities" />
      <Server id="server" />
      <Single id="error" error="Select the sector you live in" />
      <Single id="disabled" disabled defaultValue="remera" />
      <div className="grid gap-16" data-case="sizes">
        {(["sm", "md", "lg"] as const).map((s) => (
          <Combobox key={s} data-size-case={s} size={s} label={`Sector ${s}`} placeholder="Search sectors" options={SECTORS} />
        ))}
        <ComboboxMultiple data-size-case="multi-sm" size="sm" label="Sectors sm" options={SECTORS} defaultValue={["kacyiru"]} />
      </div>
    </div>
  );
}
