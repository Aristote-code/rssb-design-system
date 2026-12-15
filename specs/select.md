# Select: rules for agents

A labelled field that picks one value from a known list of 8 or more: district, month, year, bank, document type, relationship of a dependant. It is the RSSB field box with a 16 chevron, and a press opens an RSSB list (the Dropdown menu's panel, rows and tick) drawn from tokens, the same in every browser and in both themes; never the browser's or the phone's own grey list. It is the WAI-ARIA select-only combobox (Radix Select), and inside a form a hidden native select carries the value. Facts (props, values, states) are in [select.spec.json](select.spec.json), generated from the code; this file says how to choose and use it. Copy `docs/registry/ui/select.tsx` and `docs/registry/ui/field.tsx` to `components/ui/` unchanged (with the Icon files and `lib/cn.ts`), install `@radix-ui/react-select` (2.4.1), then:

```tsx
import { Select, SelectItem } from "@/components/ui/select";

const DISTRICTS = ["Bugesera", "Burera", "Gakenke", "Gasabo", "Gatsibo", "Gicumbi", "Gisagara", "Huye", "Kamonyi", "Karongi"];

export function HomeDistrict() {
  return (
    <Select label="District" hint="Where you live now" required placeholder="Select a district" name="district" autoComplete="address-level2">
      {DISTRICTS.map((district) => (
        <SelectItem key={district} value={district}>
          {district}
        </SelectItem>
      ))}
    </Select>
  );
}
```

## Rules

1. **Choose the right control.** One choice from 8 or more known options people can scan (30 districts, 12 months, banks, document types): Select. 2 options, or 3 to 7 options people compare: a RadioGroup, so every choice shows at once. Several choices: a checkbox group. Hundreds of options, or options people search for (416 administrative sectors, health facilities, member names): a [Combobox](combobox.md), or a first question that narrows the list (province, then district). Select has no search field of its own, unlike a long [Dropdown menu](dropdown-menu.md): every Select has 8 or more options, so the menu's threshold would put a field in every one, and a value people need to type to find is what the Combobox is for (its box is the search). Select's list keeps type-ahead and stops at `menu-max-height`.
2. **Every Select has a visible `label`** above the box: the thing chosen, as a noun phrase in sentence case ("District"), never an instruction ("Select district") and never a placeholder in its place.
3. **Every question has a `placeholder`:** "Select a" and the noun ("Select a district"), from the translation files. It shows in `text-muted` while the value is empty: never a valid answer, it fails `required`, and nothing is sent. Never pre-select an answer to a question. Only a setting or a filter starts on a sensible value without a placeholder (`defaultValue`).
4. **Options are `SelectItem`, short text.** `value` is never an empty string (that is the placeholder). Sentence case; put the words that tell options apart first, because the box shows the start of a long one (the list wraps it in full). No descriptions. A `leadingIcon` (16) only when every option has one. Group a long list under headings with `SelectGroup` (one level), with a `SelectSeparator` between groups.
5. **Order options the way people expect:** closest relationship first (Spouse, Child, Parent), months in calendar order, recent years first, long neutral lists such as districts alphabetically.
6. **Order is label, box, then the hint or the error.** The `hint` sits under the box and says what the choice means or where to find it, in one short sentence. The `error` takes its place while there is one, in `text-error` with the status-error icon. The component links the message that shows with `aria-describedby`.
7. **Mark only optional selects.** Without `required` the label ends with "(Optional)", lighter than the label. `required` shows no mark and sets `required` and `aria-required`. Selects inside a Fieldset show no mark. `hideNecessity` only for a filter in a toolbar or table header.
8. **Errors say what to choose:** "Select the district you live in", never "Invalid selection", "This field is required", "Please" or "Sorry".
9. **Validate on submit** with noValidate on the form; focus the error summary (more than three fields) or the first field in error. A choice has no format: never flag a select on blur. Once a select shows an error, clear it in `onValueChange` as soon as an option is chosen. Never disable the submit button to signal a missing choice.
10. **Dependent selects** (district after province) sit in one Fieldset. When the parent changes, set the child back to `value=""` (its placeholder) and replace its options; keep it `disabled` until the parent is chosen, with a hint that says so.
11. **There is no read-only Select:** Select has no `readOnly`. For a value that cannot be changed here, show it as text, or use a read-only Input with the chosen option's label (and send the option's value in a hidden input if the form needs it). To let people check their answers, show a summary of labels and values. `disabled` is only for a choice that does not apply yet, with the reason in the hint: not focusable and not sent.
12. **Never build another list** for a form value, and never use DropdownMenu to pick one: Select's list already has the listbox roles, keyboard, type-ahead and form value. DropdownMenu is for actions; the two share one panel, so they look like one family.
13. **Size by context, and match the row.** `md` (40, default) for forms, pages and dialogs; `lg` (48) for mobile forms; `sm` (36) only in dense desktop toolbars and tables used with a pointer. A Select and the Button beside it share one `size`.
14. **Never restyle.** `className` is layout only, on the whole field: margin, grid placement, flex, width. Never colour, height, padding, radius or font.
15. **Words come from the translation files:** label, hint, error, placeholder and options are your strings; "(Optional)" and "Error:" come from one FieldTextProvider per language. Set `lang` on the content; never fix the width of text.
16. **`autoComplete` on personal data:** `address-level1` (province), `address-level2` (district), `bday-month`.

## Good examples

### Province, then district

One question in two dependent selects; the district empties when the province changes.

```tsx
import * as React from "react";
import { Fieldset } from "@/components/ui/field";
import { Select, SelectItem } from "@/components/ui/select";

const DISTRICTS: Record<string, string[]> = {
  kigali: ["Gasabo", "Kicukiro", "Nyarugenge"],
  southern: ["Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"],
};

export function ProvinceAndDistrict() {
  const [province, setProvince] = React.useState("");
  const [district, setDistrict] = React.useState("");
  return (
    <Fieldset legend="Where do you live?" hint="Select your province first, then your district" required>
      <div className="grid gap-16 sm:grid-cols-2">
        <Select
          label="Province"
          placeholder="Select a province"
          name="province"
          autoComplete="address-level1"
          value={province}
          onValueChange={(next) => {
            setProvince(next);
            setDistrict("");
          }}
        >
          <SelectItem value="kigali">City of Kigali</SelectItem>
          <SelectItem value="southern">Southern Province</SelectItem>
        </Select>
        <Select
          label="District"
          disabled={!province}
          placeholder="Select a district"
          name="district"
          autoComplete="address-level2"
          value={district}
          onValueChange={setDistrict}
        >
          {(DISTRICTS[province] ?? []).map((d) => (
            <SelectItem key={d} value={d}>
              {d}
            </SelectItem>
          ))}
        </Select>
      </div>
    </Fieldset>
  );
}
```

### Bank for pension payments, grouped

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectGroup, SelectItem } from "@/components/ui/select";

export function PensionBankAccount({ error }: { error?: string }) {
  return (
    <Fieldset legend="Bank account for your pension" hint="The account must be in your name" required error={error}>
      <div className="grid gap-16 sm:grid-cols-2">
        <Select label="Bank" placeholder="Select a bank" name="bank">
          <SelectGroup label="Commercial banks">
            <SelectItem value="bk">Bank of Kigali</SelectItem>
            <SelectItem value="bpr">BPR Bank Rwanda</SelectItem>
            <SelectItem value="equity">Equity Bank Rwanda</SelectItem>
            <SelectItem value="im">I&M Bank Rwanda</SelectItem>
          </SelectGroup>
          <SelectGroup label="Microfinance banks">
            <SelectItem value="unguka">Unguka Bank</SelectItem>
            <SelectItem value="urwego">Urwego Bank</SelectItem>
          </SelectGroup>
        </Select>
        <Input label="Account number" name="accountNumber" inputMode="numeric" spellCheck={false} autoComplete="off" />
      </div>
    </Fieldset>
  );
}
```

### Month and year of a contribution period

```tsx
import { Fieldset } from "@/components/ui/field";
import { Select, SelectItem } from "@/components/ui/select";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019"];

export function ContributionPeriod() {
  return (
    <Fieldset legend="Contribution period" hint="The month and year the salaries were earned" required>
      <div className="grid grid-cols-2 gap-16">
        <Select label="Month" placeholder="Select a month" name="periodMonth">
          {MONTHS.map((m, i) => (
            <SelectItem key={m} value={String(i + 1)}>
              {m}
            </SelectItem>
          ))}
        </Select>
        <Select label="Year" placeholder="Select a year" name="periodYear">
          {YEARS.map((y) => (
            <SelectItem key={y} value={y}>
              {y}
            </SelectItem>
          ))}
        </Select>
      </div>
    </Fieldset>
  );
}
```

### Relationship of a dependant, checked on submit

Closest relationship first; the error clears as soon as an option is chosen.

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectItem } from "@/components/ui/select";

export function DependantRelationship({ onAdd }: { onAdd: (relationship: string) => void }) {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const ref = React.useRef<HTMLButtonElement>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!value) {
      setError("Select how this dependant is related to you");
      ref.current?.focus();
    } else onAdd(value);
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <Select
        ref={ref}
        label="Relationship to you"
        hint="We may ask for a birth or marriage certificate"
        required
        placeholder="Select a relationship"
        name="relationship"
        value={value}
        onValueChange={(next) => {
          setValue(next);
          if (error) setError(undefined);
        }}
        error={error}
      >
        <SelectItem value="spouse">Spouse</SelectItem>
        <SelectItem value="child">Child</SelectItem>
        <SelectItem value="adopted-child">Adopted child</SelectItem>
        <SelectItem value="stepchild">Stepchild</SelectItem>
        <SelectItem value="child-in-care">Child in your legal care</SelectItem>
        <SelectItem value="grandchild">Grandchild</SelectItem>
        <SelectItem value="parent">Parent</SelectItem>
        <SelectItem value="sibling">Brother or sister</SelectItem>
      </Select>
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Add dependant</Button>
      </div>
    </form>
  );
}
```

### A statement filter in a toolbar

A filter starts on a sensible value, so it has no placeholder; `sm` beside an `sm` Button, for a pointer-first desktop table.

```tsx
import { Button } from "@/components/ui/button";
import { Select, SelectItem } from "@/components/ui/select";

export function StatementToolbar() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      <Select size="sm" label="Period" hideNecessity name="period" defaultValue="last-12-months" className="min-w-0 flex-1">
        <SelectItem value="this-month">This month</SelectItem>
        <SelectItem value="last-3-months">Last 3 months</SelectItem>
        <SelectItem value="last-6-months">Last 6 months</SelectItem>
        <SelectItem value="last-12-months">Last 12 months</SelectItem>
        <SelectItem value="2025">2025</SelectItem>
        <SelectItem value="2024">2024</SelectItem>
        <SelectItem value="2023">2023</SelectItem>
        <SelectItem value="2022">2022</SelectItem>
      </Select>
      <Button size="sm" variant="outline" leadingIcon="document-download">
        Download statement
      </Button>
    </div>
  );
}
```

### Document type for a claim

```tsx
import { Select, SelectItem } from "@/components/ui/select";

export function ClaimDocumentType({ error }: { error?: string }) {
  return (
    <Select
      label="Document type"
      hint="Add each document for your occupational hazard claim one at a time"
      required
      placeholder="Select a document type"
      name="documentType"
      error={error}
    >
      <SelectItem value="accident-report">Accident report from your employer</SelectItem>
      <SelectItem value="medical-report">Medical report</SelectItem>
      <SelectItem value="discharge-note">Hospital discharge note</SelectItem>
      <SelectItem value="medical-receipts">Receipts for medical costs</SelectItem>
      <SelectItem value="police-report">Police report</SelectItem>
      <SelectItem value="witness-statement">Witness statement</SelectItem>
      <SelectItem value="national-id">National ID</SelectItem>
      <SelectItem value="payslip">Last payslip before the accident</SelectItem>
    </Select>
  );
}
```

### A sector people can read but not change

A select cannot be read-only: a read-only Input shows the chosen option's label, and a hidden input sends its value.

```tsx
import { Input } from "@/components/ui/input";

const SECTORS: Record<string, string> = { agriculture: "Agriculture, forestry and fishing", manufacturing: "Manufacturing", construction: "Construction" };

export function SectorFromRegistration({ sector }: { sector: string }) {
  return (
    <>
      <Input label="Sector of activity" hint="From your registration with RDB. Contact RSSB to change it." readOnly value={SECTORS[sector] ?? sector} />
      <input type="hidden" name="sector" value={sector} />
    </>
  );
}
```

### Translated words

```tsx
import { FieldTextProvider } from "@/components/ui/field";
import { Select, SelectItem } from "@/components/ui/select";

const fr = { optional: "(Facultatif)", errorPrefix: "Erreur :" };

export function FrenchBank() {
  return (
    <FieldTextProvider text={fr}>
      <div lang="fr" className="grid gap-24">
        <Select label="Banque sur laquelle votre pension est versée" required placeholder="Sélectionnez une banque" name="bank">
          <SelectItem value="bk">Bank of Kigali</SelectItem>
          <SelectItem value="bpr">BPR Bank Rwanda</SelectItem>
          <SelectItem value="equity">Equity Bank Rwanda</SelectItem>
          <SelectItem value="im">I&M Bank Rwanda</SelectItem>
        </Select>
      </div>
    </FieldTextProvider>
  );
}
```

## Bad examples, with the fix

### A hand-made select

```tsx bad raw-element arbitrary-length
export function District() {
  return (
    <select className="h-[44px] rounded-md border border-strong">
      <option>Gasabo</option>
      <option>Kicukiro</option>
    </select>
  );
}
```

Fix: Select draws the label, box, chevron, height and states; SelectItem is the option.

```tsx
import { Select, SelectItem } from "@/components/ui/select";

export function District() {
  return (
    <Select label="District" required placeholder="Select a district" name="district">
      <SelectItem value="Gasabo">Gasabo</SelectItem>
      <SelectItem value="Kicukiro">Kicukiro</SelectItem>
      <SelectItem value="Nyarugenge">Nyarugenge</SelectItem>
    </Select>
  );
}
```

### Props from another library

```tsx bad unknown-prop unknown-value
import { Select } from "@/components/ui/select";

const options = [{ value: "bk", label: "Bank of Kigali" }];

export function Bank() {
  return <Select label="Bank" options={options} isSearchable helperText="Your pension is paid here" size="large" />;
}
```

Fix: one SelectItem per option, `hint`, `size` from [select.spec.json](select.spec.json). A list people search is a [Combobox](combobox.md).

```tsx
import { Select, SelectItem } from "@/components/ui/select";

const options = [
  { value: "bk", label: "Bank of Kigali" },
  { value: "bpr", label: "BPR Bank Rwanda" },
  { value: "equity", label: "Equity Bank Rwanda" },
];

export function Bank() {
  return (
    <Select label="Bank" hint="Your pension is paid here" required placeholder="Select a bank" size="lg" name="bank">
      {options.map((o) => (
        <SelectItem key={o.value} value={o.value}>
          {o.label}
        </SelectItem>
      ))}
    </Select>
  );
}
```

### A read-only Select

```tsx bad unknown-prop
import { Select, SelectItem } from "@/components/ui/select";

export function SectorReadOnly({ sector }: { sector: string }) {
  return (
    <Select label="Sector of activity" readOnly name="sector" value={sector}>
      <SelectItem value="agriculture">Agriculture, forestry and fishing</SelectItem>
      <SelectItem value="manufacturing">Manufacturing</SelectItem>
      <SelectItem value="construction">Construction</SelectItem>
    </Select>
  );
}
```

Fix: Select has no read-only state. Show the value as text, or use a read-only Input with the chosen option's label (example above, "A sector people can read but not change").

### Two options in a select, with an instruction as the label

The linter cannot catch this; review does.

```tsx bad
import { Select, SelectItem } from "@/components/ui/select";

export function Sex() {
  return (
    <Select label="Select your sex" required name="sex">
      <SelectItem value="female">Female</SelectItem>
      <SelectItem value="male">Male</SelectItem>
    </Select>
  );
}
```

Fix: two options are radios (RadioGroup), so both show at once and nothing is chosen for the person; the label names the thing, not the action.

### A pre-selected answer and a generic error

The linter cannot catch this; review does.

```tsx bad
import { Select, SelectItem } from "@/components/ui/select";

export function Relationship() {
  return (
    <Select label="Relationship" required defaultValue="spouse" error="Invalid selection" name="relationship">
      <SelectItem value="spouse">Spouse</SelectItem>
      <SelectItem value="child">Child</SelectItem>
      <SelectItem value="adopted-child">Adopted child</SelectItem>
      <SelectItem value="stepchild">Stepchild</SelectItem>
      <SelectItem value="grandchild">Grandchild</SelectItem>
      <SelectItem value="parent">Parent</SelectItem>
      <SelectItem value="sibling">Brother or sister</SelectItem>
      <SelectItem value="child-in-care">Child in your legal care</SelectItem>
    </Select>
  );
}
```

Fix: a placeholder instead of a default answer, and an error that says what to choose.

```tsx
import { Select, SelectItem } from "@/components/ui/select";

export function Relationship({ error }: { error?: string }) {
  return (
    <Select label="Relationship to you" required placeholder="Select a relationship" error={error} name="relationship">
      <SelectItem value="spouse">Spouse</SelectItem>
      <SelectItem value="child">Child</SelectItem>
      <SelectItem value="adopted-child">Adopted child</SelectItem>
      <SelectItem value="stepchild">Stepchild</SelectItem>
      <SelectItem value="child-in-care">Child in your legal care</SelectItem>
      <SelectItem value="grandchild">Grandchild</SelectItem>
      <SelectItem value="parent">Parent</SelectItem>
      <SelectItem value="sibling">Brother or sister</SelectItem>
    </Select>
  );
}
```

### A dropdown menu as a form value picker

The linter cannot catch this; review does.

```tsx bad
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function MonthPicker({ onPick }: { onPick: (month: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" trailingIcon="chevron-down">
          Month
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => onPick("1")}>January</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onPick("2")}>February</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Fix: a form value is a Select, with a label, a placeholder and the value sent with the form. DropdownMenu is for actions.
