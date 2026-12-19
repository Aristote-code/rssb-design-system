# Link: rules for agents

Facts (props, values, tokens) are in [link.spec.json](link.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/link.tsx` to `components/ui/link.tsx` unchanged, then:

```tsx
import { Link } from "@/components/ui/link";

export function RatesNote() {
  return (
    <p className="text-content-regular text-secondary">
      Read the <Link href="/help/rates">contribution rates</Link> before you declare.
    </p>
  );
}
```

## Rules

1. **A Link goes somewhere; a Button does something.** Another page, a place on the page, a file or another site is a `Link`. Something that happens on this page (Resend code, Remove, Show more) is a `Button`; inside a line of text use the Button's link variant (see [button.md](button.md)).
2. **Variant.** `inline` (default) inside a sentence; it takes the sentence's size. `standalone` on its own line, at the end of a card or row, or as a back link. `cell` for the record's reference alone in a table's first cell: `caption-medium`, no underline at rest, underlined on hover and on keyboard focus.
3. **Size.** Standalone only: `sm` beside caption text and in card footers, `md` beside body copy.
4. **Arrows.** `arrow="forward"` when the link leads on to a list or the next level; `arrow="back"` before the parent page's title. Never with `external`.
5. **External.** Only for another site or a file the person keeps open beside a form. It opens a new tab, shows the export icon and says "(opens in a new tab)" to screen readers; translate `text={{ newTab }}`.
6. **Words.** Say where the link goes and make sense alone: "View all claims", "contribution rates". Never "click here", "read more" or "Back" alone. Name a file's type and size.
7. **Never restyle.** Inline and standalone links are always underlined; every link is text-link; no visited colour, no disabled link (write plain text). Only `variant="cell"` drops the resting underline, and only in a table's first cell. `className` is layout only.

## Good examples

### Inline in a sentence

```tsx
import { Link } from "@/components/ui/link";

export function PensionNote() {
  return (
    <p className="text-content-regular text-primary">
      Your pension is based on your average salary over the last five years. <Link href="/help/pension-calculation">See how pensions are calculated</Link>.
    </p>
  );
}
```

### At the end of a card

```tsx
import { Link } from "@/components/ui/link";

export function ClaimsCardFooter() {
  return (
    <Link variant="standalone" size="sm" arrow="forward" href="/claims">
      View all claims
    </Link>
  );
}
```

### A back link above a task page

```tsx
import { Link } from "@/components/ui/link";

export function BackToClaim() {
  return (
    <Link variant="standalone" size="sm" arrow="back" href="/claims/CLM-2026-0142">
      CLM-2026-0142
    </Link>
  );
}
```

### The reference in a table's first cell

```tsx
import { Link } from "@/components/ui/link";
import { TableCell } from "@/components/ui/table";

export function ReferenceCell() {
  return (
    <TableCell primary>
      <Link variant="cell" href="/applications/PA-2026-1042">
        PA-2026-1042
      </Link>
    </TableCell>
  );
}
```

A column of references reads as links by place and colour; the underline shows on hover and keyboard focus.

### Another site, in a new tab

```tsx
import { Link } from "@/components/ui/link";

export function IremboLink() {
  return (
    <Link variant="standalone" external href="https://irembo.gov.rw">
      Get a birth certificate on Irembo
    </Link>
  );
}
```

### A file

```tsx
import { Link } from "@/components/ui/link";

export function RatesFile() {
  return (
    <Link variant="standalone" size="sm" href="/files/contribution-rates-2026.pdf" download>
      Contribution rates 2026 (PDF, 240 KB)
    </Link>
  );
}
```

### An action in a sentence stays a Button

```tsx
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";

export function CodeHelp({ resend }: { resend: () => void }) {
  return (
    <p className="text-caption-regular text-secondary">
      Did not get the code?{" "}
      <Button variant="link" size="sm" onClick={resend}>
        Resend code
      </Button>{" "}
      or <Link href="/settings/phone">change your phone number</Link>.
    </p>
  );
}
```

## Bad examples, with the fix

### A link that does an action

```tsx bad unknown-prop
import { Link } from "@/components/ui/link";

export function Resend({ resend }: { resend: () => void }) {
  return (
    <Link href="#" disabled onClick={resend}>
      Resend code
    </Link>
  );
}
```

Fix: `<Button variant="link" size="sm" onClick={resend}>Resend code</Button>`. A Link only navigates and has no disabled state.

### Recoloured

```tsx bad colour-literal
import { Link } from "@/components/ui/link";

export function GreyLink() {
  return (
    <Link href="/claims" className="text-[#5c5c5c] no-underline">
      Claims
    </Link>
  );
}
```

Fix: leave the colour and underline to the component; a link is text-link and underlined so it is never told apart by colour alone.

### "Click here" (review only)

```tsx bad
import { Link } from "@/components/ui/link";

export function Vague() {
  return (
    <p className="text-content-regular text-primary">
      To see the contribution rates, <Link href="/help/rates">click here</Link>.
    </p>
  );
}
```

Fix: put the destination in the link: `Read the <Link href="/help/rates">contribution rates</Link>.`

### The new-tab words in their own prop

```tsx bad unknown-prop
import { Link } from "@/components/ui/link";

export function Irembo() {
  return (
    <Link lang="fr" href="https://irembo.gov.rw" external newTabLabel="(s'ouvre dans un nouvel onglet)">
      Irembo
    </Link>
  );
}
```

Fix: `text={{ newTab: "(s'ouvre dans un nouvel onglet)" }}`. The old prop still works for one release, and `npm run lint:usage` names the text key.
