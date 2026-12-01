# Flag: rules for agents

A small round country flag beside a country's name or calling code, where a country is chosen or shown (the Phone input's country button and list, a country field, a country in a record). Facts (props, values, tokens) are in [flag.spec.json](flag.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/flag.tsx` and `docs/registry/ui/flag-data.ts` to `components/ui/` unchanged (they need `docs/lib/cn.ts`, `tokens.css` and the RSSB preset, and nothing to install), then:

```tsx
import { Flag } from "@/components/ui/flag";

export function Residence() {
  return (
    <span className="inline-flex items-center gap-8">
      <Flag code="BE" />
      Belgium
    </span>
  );
}
```

## Rules

1. **Always beside the country's name or code.** The flag is decorative (`aria-hidden`): the words say which country. Give it `label` only in the rare place where nothing beside it names the country.
2. **Only for a country**: where one is chosen or shown. Never for a language (the Language switcher names the language in its own words) and never as decoration on a page.
3. **Size:** 20 (the default) beside body text and in controls; 16 beside caption text. 8 between the flag and the words.
4. **Only the countries the product needs** are drawn (`docs/scripts/flag-list.json`, compiled by `npm run flags`). Any other shows its two letters in the same round space. Add a country to the list; never draw one by hand.
5. **Never an emoji flag** (Windows shows them as two letters), never an image file and never another flag library.
6. **Never restyle.** `className` is for layout only (margin, alignment). The hairline ring and the round shape come from the component.

## Good examples

### A country in a sentence-sized row

```tsx
import { Flag } from "@/components/ui/flag";

export function Country() {
  return (
    <p className="flex items-center gap-8 text-content-regular text-primary">
      <Flag code="RW" />
      Rwanda
    </p>
  );
}
```

### Beside caption text, at 16

```tsx
import { Flag } from "@/components/ui/flag";

export function Nationality() {
  return (
    <span className="inline-flex items-center gap-8 text-caption-regular text-secondary">
      <Flag code="KE" size={16} />
      Kenyan
    </span>
  );
}
```

### In a record

```tsx
import { DescriptionList, DescriptionItem } from "@/components/ui/description-list";
import { Flag } from "@/components/ui/flag";

export function ResidenceRecord() {
  return (
    <DescriptionList>
      <DescriptionItem label="Country of residence">
        <span className="inline-flex items-center gap-8">
          <Flag code="BE" size={16} />
          Belgium
        </span>
      </DescriptionItem>
    </DescriptionList>
  );
}
```

### The phone number's country (the Phone input draws it)

```tsx
import { PhoneInput } from "@/components/ui/phone-input";

export function MobileNumber() {
  return <PhoneInput label="Mobile number" hint="We send payment updates by text message" required />;
}
```

## Bad examples, with the fix

### A prop that does not exist

```tsx bad unknown-prop
import { Flag } from "@/components/ui/flag";

export function Country() {
  return <Flag country="RW" />;
}
```

Fix: `<Flag code="RW" />`, the ISO 3166 code, with the country's name beside it.

### Restyled with a literal colour

```tsx bad colour-literal
import { Flag } from "@/components/ui/flag";

export function Country() {
  return <Flag code="RW" className="border-[#cccccc]" />;
}
```

Fix: `<Flag code="RW" />`. The hairline ring is `border-flag-ring`, set by the component in both themes.
