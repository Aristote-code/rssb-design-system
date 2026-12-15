# Button: rules for agents

Starts an action: submit a form, save, pay, open a dialog. Facts (props, values, tokens) are in [button.spec.json](button.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/button.tsx` to `components/ui/button.tsx` unchanged, then:

```tsx
import { Button } from "@/components/ui/button";

export function Example() {
  return <Button>Submit claim</Button>;
}
```

## Rules

1. **One `primary` per view.** It is the action that moves the person forward. Everything else is `secondary`, `tertiary`, `outline`, `ghost` or `link`. (A confirmation dialog's `destructive-confirm` takes the primary's place there.)
2. **Pick the variant by job, not by looks.**
   - `secondary`: a useful second action beside the primary (Save draft).
   - `outline`: neutral actions (Back, Cancel) and the safe choice beside a destructive button. White, a soft grey edge (`border-soft`), a faint shadow and a grey label: calm next to the primary.
   - `tertiary`: a lighter brand action that adds to the task (Add another dependant). Indigo label.
   - `ghost`: actions that repeat on cards and in toolbars (Edit, View details). Grey label, a faint grey fill on hover. A Table row holds no Buttons: its link opens the record, and ticked rows act through the [Selection bar](selection-bar.md).
   - `link`: an inline or footer action that must line up with text: the forward action in a card footer (Pay contribution), a follow-up beside a line of text (Change date). No padding, fill or edge; an underlined indigo label (`text-link`), so its first letter or leading icon is its left edge. Navigation renders an `<a>` with `asChild`.
   - Tertiary or ghost? If it appears once and moves the task on, `tertiary`. If it repeats per card, `ghost`. If it must line up with the text above or around it, `link`.
   - `primary` is the action gradient (`gradient-action`, Figma's `#4023ff` over `#1c099a`, eased) with a white label, over a solid `bg-primary` fallback (forced colours, print); its own 1 pixel border in the gradient's deep end (`border-action`), a 1 pixel lit edge just inside it (`border-action-edge`, faded from the top to clear by the middle) and a small drop at rest (`shadow-action-rest`) finish it, after AlignUI's fancy button; every layer inside the border (the gradient, the lit edge, the hover and pressed veils) takes the inner radius, so the corners are concentric; hover lays a light veil over it, pressed a dark one and loses the drop (as on keyboard focus, so the focus ring's gap stays clear); disabled is flat, with no edge and no shadow. The focus ring sits outside all of it. Every main button takes it: never paint it yourself, never another gradient on a button.
   - `on-brand`: the one action on a brand gradient surface (a [PromoCard](promo-card.md), the [MemberSummary](member-summary.md), a sign-in page's brand panel): the flat bright accent (`bg-brand-accent`) with the white focus ring, because a gradient button would vanish on a gradient. `on-brand-ghost`: a quiet control there (Show, Copy, Dismiss). Both only on a gradient (lint `on-brand-surface`).
     Do: `<PromoCard size="banner" title="Save for your retirement" description="Join the voluntary scheme." action={<Button variant="on-brand">Join the scheme</Button>} />`
     Don't: `<PromoCard size="banner" title="Save for your retirement" description="Join the voluntary scheme." action={<Button>Join the scheme</Button>} />` (a gradient button on a gradient)
3. **Red only for deleting or irreversible actions, and solid red only to confirm.**
   - `destructive` (outlined red: white, a soft red edge, red label) starts a destructive action on a page, card or menu ("Delete claim"). It opens a confirmation that names what will be lost; it never deletes on the first press.
   - `destructive-confirm` (solid red, white label) is only the last step of that confirmation: the button inside the "Delete claim?" dialog. It repeats the verb of the title ("Delete claim", never "OK", "Yes" or "Confirm"), comes last in the footer, and an `outline` safe choice ("Keep claim") sits before it. One per view.
   - Never solid red as a first step, in a toolbar, table row, card or menu, or for anything that is not destructive (Sign out, Cancel editing and Close are not destructive: use `outline` or `ghost`).
4. **Size by context, and match neighbours.** `md` (40, default) for forms, pages, dialogs; `lg` (48) for one main action on a mobile screen and for the stacked footer of a bottom sheet. `sm` (36) only in dense desktop tables and toolbars used with a pointer: on touch screens use `md` or larger. Every control in a row uses the same size. `link` has no control height: it is as tall as its line (`sm` 20 with `caption-bold` and 16 icons, beside caption text and in card footers; `md` 24 with `content-bold` and 20 icons, beside body copy; `lg` draws as `md`), with a 24 target, so it never sits in a row of 36/40/48 controls.
5. **Loading, not disabled, while an action runs.** Set `loading` after the press: it keeps focus, ignores more presses (no double payment) and sets `aria-busy`. Announce the result in a `role="status"` region. Give a button that loads a `leadingIcon` if its width must not change.
6. **Disable only when the action is truly unavailable,** and show why in visible text linked with `aria-describedby`. Never disable Submit until a form is valid: keep it enabled and show errors on submit. The one carve-out is a work-gated action (Approve until every document is reviewed, Upload until a file is chosen): disabled with the reason beside it ("2 of 3 documents reviewed"), as DESIGN.md (Forms) says.
7. **`iconOnly` needs `aria-label`** naming the action ("Search members"). Icons in `leadingIcon` and `trailingIcon` are decorative; the label carries the meaning.
8. **Icons are RSSB icon names.** `leadingIcon="add"`, `trailingIcon="arrow-right"`: the button draws them at its size (16 at `sm`, 20 at `md` and `lg`). For `iconOnly`, the child is `<Icon name="search-normal" />` from `@/components/ui/icon`, with no `size`. Never pass an element or an icon from another library ([icon.md](icon.md)).
9. **Navigation is a link.** Use `asChild` with an `<a>` or `next/link` inside. `loading` does not work with `asChild`. With `disabled`, the link is made inert: `aria-disabled`, out of the tab order, clicks do nothing.
10. **`type="submit"` only on the button that submits the form.** The default is `type="button"`.
11. **Never restyle.** No colour, border, shadow, height, padding, radius or font classes and no `style` colours. `className` is for layout only (margin, `w-full`, flex). The soft edge of `outline` and `destructive` is deliberate: the label identifies the button, so the edge does not need 3:1; never darken it to `border-strong`. The focus ring is indigo, and red on `destructive` and `destructive-confirm`; never change it. If no variant fits, report it.
12. **Labels:** verb + noun, sentence case, one to three words, no full stop, from the translation files.

## Good examples

### Claim form actions

Back, save, submit: one primary, the others quieter, submit shows progress.

```tsx
import { Button } from "@/components/ui/button";

export function ClaimFormActions({ submitting, onBack, onSaveDraft }: { submitting: boolean; onBack: () => void; onSaveDraft: () => void }) {
  return (
    <div className="flex flex-wrap justify-between gap-8 border-t border-default pt-24">
      <Button variant="outline" leadingIcon="arrow-left" onClick={onBack}>
        Back
      </Button>
      <div className="flex gap-8">
        <Button variant="secondary" onClick={onSaveDraft}>
          Save draft
        </Button>
        <Button type="submit" form="claim-form" loading={submitting} leadingIcon="tick-circle">
          Submit claim
        </Button>
      </div>
    </div>
  );
}
```

### Contribution payment confirmation

The pay button loads while the payment runs and the result is announced.

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";

export function ConfirmContributionPayment({ amount, pay, onCancel }: { amount: string; pay: () => Promise<void>; onCancel: () => void }) {
  const [paying, setPaying] = React.useState(false);
  const [message, setMessage] = React.useState("");

  async function confirm() {
    setPaying(true);
    try {
      await pay();
      setMessage("Payment received.");
    } catch {
      setMessage("The payment did not go through. Check your balance and try again.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <section className="grid gap-16 rounded-lg bg-surface p-24">
      <p className="text-primary">You are paying {amount} for November 2026.</p>
      <div className="flex justify-end gap-8">
        <Button variant="outline" onClick={onCancel}>
          Change amount
        </Button>
        <Button loading={paying} onClick={confirm}>
          Pay {amount}
        </Button>
      </div>
      <p role="status" className="text-primary">
        {message}
      </p>
    </section>
  );
}
```

### Starting a destructive action

On the claim page the button is outlined red and only opens the confirmation; nothing is deleted yet.

```tsx
import { Button } from "@/components/ui/button";

export function ClaimDangerZone({ onAskDelete }: { onAskDelete: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-16 border-t border-default pt-24">
      <p className="text-secondary">Deleting a draft claim removes its answers and attachments.</p>
      <Button variant="destructive" leadingIcon="trash" onClick={onAskDelete}>
        Delete claim
      </Button>
    </div>
  );
}
```

### Dialog footer: the last step of a confirmation

The dialog title asks "Delete claim?" and its body names what will be lost. The confirm button is solid red (`destructive-confirm`), repeats the verb, comes last and loads while the claim is deleted; the safe choice is outline. (This is the footer only: RSSB has no Dialog component, so report the gap rather than building one.)

```tsx
import { Button } from "@/components/ui/button";

export function DeleteClaimFooter({ deleting, onKeep, onDelete }: { deleting: boolean; onKeep: () => void; onDelete: () => void }) {
  return (
    <div className="flex justify-end gap-8 pt-24">
      <Button variant="outline" onClick={onKeep}>
        Keep claim
      </Button>
      <Button variant="destructive-confirm" loading={deleting} onClick={onDelete}>
        Delete claim
      </Button>
    </div>
  );
}
```

### Actions on ticked rows

Rows carry no Buttons. Tick rows and the Selection bar holds the actions for all of them: sm Buttons with an icon and a verb, a destructive one last in red, which opens a confirmation.

```tsx
import { SelectionBar } from "@/components/ui/selection-bar";

export function DependantsSelection({ count, onClear, onDownload, onAskRemove }: { count: number; onClear: () => void; onDownload: () => void; onAskRemove: () => void }) {
  return (
    <SelectionBar
      label="Selected dependants"
      count={count}
      onClear={onClear}
      actions={[
        { id: "certificates", label: "Download certificates", icon: "document-download", onSelect: onDownload },
        { id: "remove", label: "Remove", icon: "user-remove", destructive: true, onSelect: onAskRemove },
      ]}
    />
  );
}
```

### Empty state call to action

One primary action, in the EmptyState, rendered as a link because it opens another page.

```tsx
import Link from "next/link";
import { NoClaimsIllustration } from "@/components/illustrations/no-claims";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function NoClaimsYet() {
  return (
    <EmptyState
      media={<NoClaimsIllustration />}
      title="No claims yet"
      description="When you claim a medical or pension benefit, it appears here."
      actions={
        <Button asChild leadingIcon="add">
          <Link href="/claims/new">Start a claim</Link>
        </Button>
      }
    />
  );
}
```

### Labels in Kinyarwanda and French

Labels grow by half or more in translation. No button has a fixed width: the row wraps, and below `sm` the buttons stack at full width in the same order.

```tsx
import { Button } from "@/components/ui/button";

export function ClaimFooter({ lang, labels }: { lang: "rw" | "en" | "fr"; labels: { back: string; save: string; submit: string } }) {
  return (
    <div lang={lang} className="flex flex-col gap-8 sm:flex-row sm:flex-wrap">
      <Button variant="outline" className="w-full sm:w-auto">
        {labels.back}
      </Button>
      <Button variant="secondary" className="w-full sm:w-auto">
        {labels.save}
      </Button>
      <Button type="submit" className="w-full sm:w-auto">
        {labels.submit}
      </Button>
    </div>
  );
}
```

### Sign in with national ID

A full-width primary under the field it submits; the field and the button share one size. Submit stays enabled: an empty or short ID shows an error on submit.

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NationalIdSignIn({ error, checking, onSubmit }: { error?: string; checking: boolean; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void }) {
  return (
    <form noValidate onSubmit={onSubmit} className="flex w-full max-w-measure-narrow flex-col gap-24">
      <Input label="National ID" hint="16 digits, on the front of your ID card" hideNecessity name="nationalId" inputMode="numeric" autoComplete="username" spellCheck={false} error={error} />
      <Button type="submit" leadingIcon="personalcard" loading={checking} className="w-full">
        Sign in
      </Button>
    </form>
  );
}
```

### Toolbar search and an unavailable action

Icon-only buttons carry an `aria-label`; a disabled button says why.

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function StatementToolbar({ onSearch, periodOpen }: { onSearch: () => void; periodOpen: boolean }) {
  return (
    <div className="flex items-center gap-8">
      <Button iconOnly variant="outline" size="sm" aria-label="Search statements" onClick={onSearch}>
        <Icon name="search-normal" />
      </Button>
      <Button size="sm" disabled={!periodOpen} aria-describedby="payment-period">
        Pay contribution
      </Button>
      <p id="payment-period" className="text-muted">
        {periodOpen ? "Payments are open until 15 December." : "Payments open on 1 December."}
      </p>
    </div>
  );
}
```

### Card footer link

The forward action of a card is a `link` Button: its label starts at the content edge, in line with the title and text above it, and its arrow icon trails the label. It goes to another page, so it renders an `<a>`.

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

### A follow-up action in a line of text

A `link` Button inside a sentence takes the size of the text around it (`sm` in caption text, `md` in body copy), so the line keeps its height and the label sits on the text's baseline.

```tsx
import { Button } from "@/components/ui/button";

export function PaymentDate({ date, onChange }: { date: string; onChange: () => void }) {
  return (
    <p className="m-0 text-caption-regular text-secondary">
      Your contribution is paid on {date} each month.{" "}
      <Button variant="link" size="sm" onClick={onChange}>
        Change date
      </Button>
    </p>
  );
}
```

## Bad examples, with the fix

### Two primaries and labels that say nothing

The linter cannot catch this; review does.

```tsx bad
import { Button } from "@/components/ui/button";

export function RemoveDependantFooter() {
  return (
    <div className="flex gap-8">
      <Button>Yes</Button>
      <Button>OK</Button>
    </div>
  );
}
```

Fix: one confirm button that repeats the verb, solid red because it is the last step of a destructive confirmation, and a safe outline choice before it.

```tsx
import { Button } from "@/components/ui/button";

export function RemoveDependantFooter() {
  return (
    <div className="flex gap-8">
      <Button variant="outline">Keep dependant</Button>
      <Button variant="destructive-confirm">Remove dependant</Button>
    </div>
  );
}
```

### Solid red as the first step

The linter cannot catch this; review does. Solid red in a table row deletes on one press and shouts on every row.

```tsx bad
import { Button } from "@/components/ui/button";

export function ClaimRow({ onDelete }: { onDelete: () => void }) {
  return (
    <div className="flex justify-end gap-4">
      <Button variant="destructive-confirm" size="sm" onClick={onDelete}>
        Delete
      </Button>
    </div>
  );
}
```

Fix: the row holds no actions. Its link opens the claim, where an outlined red `destructive` Button opens the confirmation; ticked rows are deleted from the [Selection bar](selection-bar.md)'s destructive action, which confirms too. The solid red button lives only in that dialog (see "Dialog footer: the last step of a confirmation"). The outlined red `destructive` button is for a single destructive action on a page, a card or a menu, never repeated on every row.

```tsx
import { Button } from "@/components/ui/button";

export function ClaimDeleteAction({ onAskDelete }: { onAskDelete: () => void }) {
  return (
    <div className="flex justify-end gap-8">
      <Button variant="destructive" leadingIcon="trash" onClick={onAskDelete}>
        Delete claim
      </Button>
    </div>
  );
}
```

### A hand-styled button

```tsx bad raw-element colour-literal arbitrary-length
export function SubmitClaim() {
  return <button className="h-[40px] rounded-[8px] bg-[#3725c7] px-[16px] text-white">Submit Claim</button>;
}
```

Fix: the component carries the colours, height, radius and focus ring; the label is sentence case.

```tsx
import { Button } from "@/components/ui/button";

export function SubmitClaim() {
  return <Button type="submit">Submit claim</Button>;
}
```

### A link Button as the main action of a form

The linter cannot catch this; review does. A link has no control height, so it does not line up with the md field and button around it, and it reads as a way out, not the step forward.

```tsx bad
import { Button } from "@/components/ui/button";

export function ClaimFooter({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex items-center gap-8">
      <Button variant="outline" onClick={onBack}>
        Back
      </Button>
      <Button variant="link" type="submit">
        Submit claim
      </Button>
    </div>
  );
}
```

Fix: the step forward is `primary`; a link Button is only for an action that lines up with text (a card footer, a sentence).

```tsx
import { Button } from "@/components/ui/button";

export function ClaimFooter({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex items-center gap-8">
      <Button variant="outline" onClick={onBack}>
        Back
      </Button>
      <Button type="submit">Submit claim</Button>
    </div>
  );
}
```

### Props from another library

```tsx bad unknown-value unknown-prop icon-import
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export function CancelPayment({ busy }: { busy: boolean }) {
  return (
    <Button variant="danger" size="large" isLoading={busy} icon={<X />}>
      Cancel payment
    </Button>
  );
}
```

Fix: names from [button.spec.json](button.spec.json): `destructive`, `lg`, `loading`, `leadingIcon`, and an RSSB icon name instead of an icon from another library.

```tsx
import { Button } from "@/components/ui/button";

export function CancelPayment({ busy }: { busy: boolean }) {
  return (
    <Button variant="destructive" size="lg" loading={busy} leadingIcon="close">
      Cancel payment
    </Button>
  );
}
```

### An unlabelled icon button that navigates

```tsx bad button-icon-only-label
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function SearchMembers({ go }: { go: (href: string) => void }) {
  return (
    <Button iconOnly variant="ghost" onClick={() => go("/members/search")}>
      <Icon name="search-normal" />
    </Button>
  );
}
```

Fix: navigation is a link (`asChild`), and the icon-only button has an `aria-label`.

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function SearchMembers() {
  return (
    <Button asChild iconOnly variant="ghost" aria-label="Search members">
      <Link href="/members/search">
        <Icon name="search-normal" />
      </Link>
    </Button>
  );
}
```
