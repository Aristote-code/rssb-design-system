# Divider: rules for agents

Facts (props, values, tokens) are in [divider.spec.json](divider.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/divider.tsx` to `components/ui/divider.tsx` unchanged, then:

```tsx
import { Divider } from "@/components/ui/divider";

export function Example() {
  return <Divider />;
}
```

## Rules

1. **When.** Where space alone does not separate two groups: facts inside a card, a total under its lines, sections of a settings page, groups in a toolbar.
2. **Never the only cue.** Keep the space and the headings; the rule is a soft, decorative edge.
3. **Orientation.** `horizontal` (default) between stacked groups; `vertical` between items in a row that stretches (`items-stretch`).
4. **Label.** One to three words ("or", "2025"), horizontal only, from the translation files.
5. **Decorative by default.** Use `decorative={false}` only for a break the reader should hear.
6. **Spacing.** From the layout's gap or `className` (`my-16`, `my-24`). Never colour or thickness.
7. **Not everywhere.** Menus use `DropdownMenuSeparator`; tables draw their own row lines; page sections are headings and dividers, not cards inside cards.

## Good examples

### Between two sign-in options

```tsx
import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";

export function SignInOptions() {
  return (
    <div className="grid gap-16">
      <Button className="w-full">Sign in with your phone number</Button>
      <Divider label="or" />
      <Button variant="outline" className="w-full">
        Sign in with your national ID
      </Button>
    </div>
  );
}
```

### Above a total

```tsx
import { Divider } from "@/components/ui/divider";

export function Total() {
  return (
    <div className="grid gap-12 text-content-regular">
      <p className="text-secondary">Pension, 6%: RWF 2,887,560</p>
      <p className="text-secondary">Occupational hazards, 2%: RWF 962,520</p>
      <Divider />
      <p className="text-content-bold text-primary">Total due: RWF 3,850,080</p>
    </div>
  );
}
```

### Between toolbar groups

```tsx
import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";

export function Toolbar() {
  return (
    <div className="flex items-stretch gap-8">
      <Button variant="outline" size="sm">
        Download
      </Button>
      <Divider orientation="vertical" />
      <Button variant="ghost" size="sm">
        Next month
      </Button>
    </div>
  );
}
```

### A year in a long list

```tsx
import { Divider } from "@/components/ui/divider";

export function YearBreak() {
  return <Divider label="2025" />;
}
```

### Space set by the layout

```tsx
import { Divider } from "@/components/ui/divider";

export function Spaced() {
  return <Divider className="my-24" />;
}
```

## Bad examples, with the fix

### A thicker, coloured rule

```tsx bad colour-literal
import { Divider } from "@/components/ui/divider";

export function Heavy() {
  return <Divider className="border-[#3725c7]" />;
}
```

Fix: leave colour and thickness to the component.

### A prop it does not have

```tsx bad unknown-prop
import { Divider } from "@/components/ui/divider";

export function Dashed() {
  return <Divider variant="dashed" />;
}
```

Fix: one look; leave `variant` out.

### A divider instead of a heading (review only)

```tsx bad
import { Divider } from "@/components/ui/divider";

export function Sections() {
  return (
    <div className="grid gap-16">
      <p className="text-content-regular text-primary">Phone number: 078 *** **45</p>
      <Divider />
      <p className="text-content-regular text-primary">PIN: set on 2 March 2026</p>
    </div>
  );
}
```

Fix: give each section a heading ("Contact details", "Security"); add the divider between headed sections only.
