# Card: rules for agents

A bordered surface for one thing the person scans as a unit: a contribution period, a claim, a dependant, an employer account. `Card` is the surface; `CardHeader` holds the eyebrow, the `CardTitle` and a `CardDescription`, with an optional action at its end; any content follows; `CardFooter` holds the forward action. `CardTitle href` makes the whole card one link. `CardSelectable` makes a card one option of a `RadioGroup` or `CheckboxGroup`. Facts (props, values, tokens) are in [card.spec.json](card.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/card.tsx` to `components/ui/card.tsx` unchanged, beside `icon.tsx` and `icon-data.ts` (and, for `CardSelectable`, `radio.tsx` or `checkbox.tsx` with `field.tsx`), with `docs/lib/cn.ts`, `tokens.css` and the RSSB preset; nothing to install. Then:

```tsx
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function Example() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Community-based health insurance</CardTitle>
        <CardDescription>Covers you and 4 members of your household</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">Paid until 30 June 2027</p>
    </Card>
  );
}
```

## Rules

1. **Not every group is a card.** Use a card for one thing (a claim, a dependant, a contribution period) or a group read as one. Page sections are headings and dividers. Never put a card inside a card: the inner group is `variant="subtle"` or a divider.
2. **Two variants.** `outline` (the default): `bg-surface` with a `border-default` edge, `radius-lg`, no shadow. `subtle`: a quiet fill with no edge, one step darker than the card around it (`bg-subtle` in light, `bg-page` in dark), only for a group inside a card or panel. No shadow on any card: shadows mean "floating" (menus, dialogs).
3. **Padding:** leave the default `padding="responsive"` (24 from the sm breakpoint up, 16 below). `padding="md"` (16 everywhere) for a dense grid of small cards. Never set padding, gap, radius or colour with `className`.
4. **The header.** `CardTitle` names the thing, not its type: "Claim CLM-2026-0142", not "Claim card". Pick its heading level with `as` by the page outline (`h3` by default, `h2` when cards are the page's main sections) and its style with `size` by role (`md` for a card, `lg` for a large panel). `eyebrow` is a short category in sentence case: never upper case, never coloured, no dot. `CardDescription` is one line of supporting copy.
5. **Actions.** A whole-card action ("Change", "View all") goes in `CardHeader action`, usually a `tertiary` `sm` Button. The forward action ("Pay contribution", "Download statement") goes in `CardFooter` as a `link` `sm` Button: it has no padding, so its label (or leading icon) lines up with the title and text above it. A footer action that goes to another page renders an `<a>` (`Button asChild`). One primary Button per view, across all cards. When cards repeat an action, name each with `aria-label` that starts with the visible words ("Change Uwase Diane").
6. **A card that goes somewhere is a link card:** `CardTitle href`. The whole card becomes one link named by the title; the header ends with a chevron. Nothing else in it may be a link or a button. Never wrap a card in `<a>`, never put `onClick` on a card.
7. **An option drawn as a card is `CardSelectable`** around one `Radio` (in a `RadioGroup`) or one `Checkbox` with a `value` (in a `CheckboxGroup`). The group is the question (legend, hint, cards, error) and owns the value. The control stays visible in every card. Use it when each option needs a line of explanation (payment methods, plans); short options are plain radios or checkboxes. A follow-up question goes in the Radio's reveal prop.
8. **Icon and price on a selectable card.** `icon` (an RSSB icon name) draws a bulk icon in a 40 shell at the start and moves the control to the end, as Untitled UI's icon cards: use it when a picture tells the options apart (a bank and a mobile wallet; approve, send back, reject), and give every card in the group an icon or none. `price` puts a short figure inline after the label, one step lighter ("RWF 5,000 a month", "6% of gross salary"); it is part of the option's name. Put both on `CardSelectable`, never on the Radio or Checkbox, and never draw your own icon or price inside the label.
9. **Spacing of selectable cards:** stacked straight inside the group they sit 12 apart on their own. Side by side, put your own grid inside the group (`grid gap-12 sm:grid-cols-2`).
10. **Status is a word in a Badge inside the card,** never the colour of the card, its edge or a dot.
11. **Lists of cards** go in a list (ul) with one item (li) per card. `as="section"` for a card that is a region of the page (named by its title), `as="article"` for a self-contained item in a feed.
12. **Translations:** titles, eyebrows, descriptions and option labels come from the translation files (Kinyarwanda, English, French) and wrap; never truncate, never fix a card's width or height.

## Good examples

### A contribution with its forward action

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function ContributionCard() {
  return (
    <Card>
      <CardHeader eyebrow="Pension">
        <CardTitle>November 2026 contribution</CardTitle>
        <CardDescription>Declared by Inyange Industries Ltd</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">RWF 45,000 due by 15 December</p>
      <CardFooter>
        <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
          <a href="/contributions/2026-11/pay">Pay contribution</a>
        </Button>
      </CardFooter>
    </Card>
  );
}
```

### A header action

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function PaymentDetails() {
  return (
    <Card>
      <CardHeader
        action={
          <Button variant="tertiary" size="sm" aria-label="Change payment details">
            Change
          </Button>
        }
      >
        <CardTitle>Payment details</CardTitle>
        <CardDescription>Where we pay your pension</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">MTN Mobile Money, 078 812 3456</p>
    </Card>
  );
}
```

### A list of link cards

```tsx
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ClaimsList({ claims }: { claims: { id: string; type: string; detail: string }[] }) {
  return (
    <ul className="m-0 grid list-none gap-12 p-0" aria-label="Your claims">
      {claims.map((c) => (
        <li key={c.id}>
          <Card padding="md">
            <CardHeader eyebrow={c.type}>
              <CardTitle href={`/claims/${c.id}`}>{`Claim ${c.id}`}</CardTitle>
              <CardDescription>{c.detail}</CardDescription>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}
```

### A group inside a card

```tsx
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function EmployerAccount() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Inyange Industries Ltd</CardTitle>
        <CardDescription>Employer number 1002 3456</CardDescription>
      </CardHeader>
      <Card variant="subtle" padding="md">
        <dl className="m-0 grid gap-8">
          <div className="flex flex-wrap justify-between gap-x-16">
            <dt className="text-caption-regular text-secondary">Registered employees</dt>
            <dd className="m-0 text-caption-medium text-primary">128</dd>
          </div>
        </dl>
      </Card>
    </Card>
  );
}
```

### A grid of figures

```tsx
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function EmployerFigures({ figures }: { figures: { label: string; value: string }[] }) {
  return (
    <ul className="m-0 grid list-none gap-16 p-0 sm:grid-cols-3">
      {figures.map((f) => (
        <li key={f.label} className="grid">
          <Card padding="md">
            <CardHeader>
              <CardTitle>{f.label}</CardTitle>
            </CardHeader>
            <p className="m-0 text-hero-bold text-primary">{f.value}</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
```

### Payment methods as selectable cards, with a follow-up field

```tsx
import { CardSelectable } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function RefundMethod({ error }: { error?: string }) {
  return (
    <RadioGroup legend="Where should we send your refund?" name="refundMethod" required error={error}>
      <CardSelectable>
        <Radio
          value="momo"
          label="Mobile money"
          description="Arrives the same day"
          reveal={<Input label="Mobile money number" type="tel" name="refundMomo" autoComplete="tel" required />}
        />
      </CardSelectable>
      <CardSelectable>
        <Radio value="bank" label="Bank account" description="Takes up to 2 working days" />
      </CardSelectable>
    </RadioGroup>
  );
}
```

### Several choices as checkbox cards

```tsx
import { CardSelectable } from "@/components/ui/card";
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";

export function BenefitsApplied() {
  return (
    <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="benefits" required>
      <CardSelectable>
        <Checkbox value="pension" label="Old-age pension" description="Paid each month from the age of 60" />
      </CardSelectable>
      <CardSelectable>
        <Checkbox value="survivor" label="Survivor's pension" description="For the family of a member who has died" />
      </CardSelectable>
    </CheckboxGroup>
  );
}
```

### Bank accounts as icon cards

```tsx
import { CardSelectable } from "@/components/ui/card";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function PensionAccount() {
  return (
    <RadioGroup legend="Where should we pay your pension?" hint="The account must be in your name" name="pensionAccount" required>
      <CardSelectable icon="bank">
        <Radio value="bk-4521" label="Bank of Kigali, account ending 4521" description="Current account, used for your last 12 payments" />
      </CardSelectable>
      <CardSelectable icon="wallet-money">
        <Radio value="momo" label="MTN Mobile Money, 078 812 3456" description="Paid the same day" />
      </CardSelectable>
    </RadioGroup>
  );
}
```

### Plans with a price

```tsx
import { CardSelectable } from "@/components/ui/card";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function EjoHezaPlan() {
  return (
    <RadioGroup legend="Which Ejo Heza plan do you want?" name="ejoHezaPlan" required>
      <CardSelectable icon="wallet" price="RWF 1,000 a month">
        <Radio value="starter" label="Starter" description="Long-term savings, paid out from the age of 55" />
      </CardSelectable>
      <CardSelectable icon="wallet-add" price="RWF 5,000 a month">
        <Radio value="standard" label="Standard" description="Savings and life cover for your family" />
      </CardSelectable>
    </RadioGroup>
  );
}
```

### A checker's decision, with the reason inside the card

```tsx
import { CardSelectable } from "@/components/ui/card";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { Textarea } from "@/components/ui/textarea";

export function CheckerDecision() {
  return (
    <RadioGroup legend="Your decision on claim CLM-2026-0142" hint="Prepared by Mugisha Eric" name="decision" required>
      <CardSelectable icon="tick-circle">
        <Radio value="approve" label="Approve" description="The claim goes to payment" />
      </CardSelectable>
      <CardSelectable icon="close-circle">
        <Radio
          value="reject"
          label="Reject"
          description="The member is told why, and can appeal"
          reveal={<Textarea label="Reason for rejecting" name="rejectReason" rows={3} required />}
        />
      </CardSelectable>
    </RadioGroup>
  );
}
```

## Bad examples, with the fix

### A padded footer action

```tsx bad
import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function StatementCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>2025 contribution statement</CardTitle>
      </CardHeader>
      <CardFooter>
        <Button asChild variant="tertiary" size="sm" leadingIcon="document-download">
          <a href="/statements/2025.pdf">Download statement</a>
        </Button>
      </CardFooter>
    </Card>
  );
}
```

Fix: the link Button, `<Button asChild variant="link" size="sm" leadingIcon="document-download">`. A tertiary Button keeps its 12 of side padding, so its icon starts 12 in from the title above it and the footer looks indented (review only).

### A clickable div

```tsx bad
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function ClaimCard({ open }: { open: () => void }) {
  return (
    <Card onClick={open}>
      <CardHeader>
        <CardTitle>Claim CLM-2026-0142</CardTitle>
      </CardHeader>
    </Card>
  );
}
```

Fix: `<CardTitle href="/claims/CLM-2026-0142">`. A card with `onClick` is not a link: it cannot be reached with Tab, has no name and does not open in a new tab (review only).

### A card wrapped in a link, with a button inside

```tsx bad
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function StatementCard() {
  return (
    <a href="/statements/2025">
      <Card>
        <CardHeader action={<Button variant="tertiary" size="sm">Download</Button>}>
          <CardTitle>2025 statement</CardTitle>
        </CardHeader>
      </Card>
    </a>
  );
}
```

Fix: either a link card (`CardTitle href`, nothing else interactive) or a static card with the action in `CardFooter` ("Download statement"). A wrapping `<a>` makes every word on the card the link's name and puts a button inside a link (review only).

### A restyled card with a shadow and a coloured eyebrow

```tsx bad colour-literal unknown-class
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function PromoCard() {
  return (
    <Card className="shadow-lg bg-[#f6f5ff] p-6">
      <CardHeader eyebrow={<span className="uppercase text-link">Category</span>}>
        <CardTitle>Ejo Heza savings</CardTitle>
      </CardHeader>
    </Card>
  );
}
```

Fix: `<Card>` as it is, `eyebrow="Long-term savings"`. Cards have an edge and no shadow, their colours and padding come from the component, and the eyebrow is sentence case in its own `text-secondary`: indigo text means a link.

### Props from another library

```tsx bad unknown-prop unknown-value
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function ElevatedCard() {
  return (
    <Card variant="elevated" shadow="sm" clickable>
      <CardHeader>
        <CardTitle>Your dependants</CardTitle>
      </CardHeader>
    </Card>
  );
}
```

Fix: `variant="outline"` (the default) with no shadow; a card that goes somewhere is `CardTitle href`.

### Selectable cards built by hand

```tsx bad raw-element
export function PlanChoice() {
  return (
    <div className="grid gap-12">
      <button type="button" className="rounded-lg border border-selected bg-primary-subtle p-16 text-start">
        Basic plan
      </button>
      <button type="button" className="rounded-lg border border-default bg-surface p-16 text-start">
        Full plan
      </button>
    </div>
  );
}
```

Fix: a `RadioGroup` with a legend and one `CardSelectable` around a `Radio` per plan. Buttons give no question, no chosen state for screen readers, no radio to see, no arrow keys and no error.

### An icon and a price drawn inside the label

```tsx bad unknown-prop
import { CardSelectable } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function PlanChoice() {
  return (
    <RadioGroup legend="Which plan do you want?" name="plan" required>
      <CardSelectable>
        <Radio value="standard" icon="wallet" label={<><Icon name="wallet" /> Standard RWF 5,000 a month</>} />
      </CardSelectable>
    </RadioGroup>
  );
}
```

Fix: `<CardSelectable icon="wallet" price="RWF 5,000 a month">` around `<Radio value="standard" label="Standard" />`. The card draws the shell and moves the radio to the end, and the price takes its lighter style and stays in the option's name.
