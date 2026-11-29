# Confirmation: rules for agents

The page after someone sends something: a success icon, what was done, the reference number with Copy, what happens next and one way on. Facts (props, values, tokens) are in [confirmation.spec.json](confirmation.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/confirmation.tsx` to `components/ui/confirmation.tsx` unchanged (beside `button.tsx`, `featured-icon.tsx` and the Icon files), then:

```tsx
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export default function ClaimSentPage() {
  return (
    <Confirmation
      title="Claim sent"
      description="We will reply by SMS within 10 working days."
      reference="CLM-2026-0142"
      actions={<Button asChild><a href="/claims">Go to my claims</a></Button>}
    />
  );
}
```

## Rules

1. **The whole page after a send.** Use it after a claim, a declaration, a registration or a payment is sent, as the only content of the App shell's main region (layout L12). A small change saved on a working page is a Toast; a failed send is an Alert or ErrorSummary on the form.
2. **The title says what was done,** in a few words: "Claim sent", "November declaration submitted", "RWF 5,000 saved". Never "Success", "Thank you" or "Done".
3. **The title is the page's h1.** Do not add a PageHeader or a TopBar title above it. `titleAs="h2"` only inside a page that already has an h1.
4. **Give the reference** whenever RSSB can look the thing up by it, exactly as the service returns it. Never put it in the title or the description.
5. **Say what happens next and when:** one sentence in `description` (when and how they will hear back), and the steps in `nextSteps`: up to four short sentences, or a Timeline when the stages have names and times.
6. **One primary Button** for what to do now ("Go to my claims", "Pay contributions"); a second way on is an outline Button before it ("Download receipt"). Never a Button back to the form, never two primaries.
7. **Never restyle the panel.** The success icon, the centred head and the left-aligned next steps are fixed; `className` is layout only.
8. **Words from the translation files:** the title and description, and `text` for the reference label, "What happens next" and the copy words.

## Good examples

### A medical refund claim

```tsx
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export function ClaimSent() {
  return (
    <Confirmation
      title="Claim sent"
      description="We have your medical refund claim. We will reply by SMS within 10 working days."
      reference="CLM-2026-0142"
      nextSteps={["A claims officer checks your invoice and treatment sheet.", "Once approved, we pay the refund into your bank account within 5 days."]}
      actions={
        <>
          <Button variant="outline" leadingIcon="document-download">Download receipt</Button>
          <Button asChild><a href="/claims">Go to my claims</a></Button>
        </>
      }
    />
  );
}
```

### An employer's declaration, with what to do next

```tsx
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export function DeclarationSubmitted() {
  return (
    <Confirmation
      title="November declaration submitted"
      description="Umucyo Builders Ltd declared 40 employees and RWF 4,812,000 in contributions."
      reference="DCL-2026-11-00418"
      nextSteps={["Pay RWF 4,812,000 by 15 December 2026 to avoid a penalty."]}
      actions={<Button asChild><a href="/payments/new">Pay contributions</a></Button>}
    />
  );
}
```

### Next steps as named stages

```tsx
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function PensionApplied() {
  return (
    <Confirmation
      title="Pension application sent"
      reference="PEN-2026-00731"
      nextSteps={
        <Timeline size="sm" aria-label="Stages of your application">
          <TimelineItem status="complete" title="Application sent" time="Today" />
          <TimelineItem status="current" title="Documents checked" time="Within 5 working days" />
          <TimelineItem status="upcoming" title="First payment" />
        </Timeline>
      }
      actions={<Button asChild><a href="/applications/PEN-2026-00731">Track my application</a></Button>}
    />
  );
}
```

### In Kinyarwanda

```tsx
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export function ConfirmationRw() {
  return (
    <Confirmation
      lang="rw"
      title="Ikirego cyoherejwe"
      description="Tuzagusubiza kuri SMS mu minsi 10 y'akazi."
      reference="CLM-2026-0142"
      text={{ reference: "Nimero y'ikirego", nextSteps: "Ibikurikiraho", copy: "Koporora", copied: "Byakoporowe" }}
      actions={<Button asChild><a href="/ibirego">Jya ku birego byanjye</a></Button>}
    />
  );
}
```

## Bad examples, with the fix

### A colour of its own

```tsx bad colour-literal
import { Confirmation } from "@/components/ui/confirmation";

export function GreenPanel() {
  return <Confirmation title="Claim sent" reference="CLM-2026-0142" className="bg-[#1d8a4e]" />;
}
```

Fix: leave the look to the component; the success shows in the icon and the words.

### A different icon

```tsx bad unknown-prop
import { Confirmation } from "@/components/ui/confirmation";

export function PartyIcon() {
  return <Confirmation title="Claim sent" icon="star" reference="CLM-2026-0142" />;
}
```

Fix: the success icon is fixed; remove `icon`.

### Two primary Buttons and a vague title (review only)

```tsx bad
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export function Vague() {
  return (
    <Confirmation
      title="Success!"
      actions={
        <>
          <Button>Submit another claim</Button>
          <Button>Go to home</Button>
        </>
      }
    />
  );
}
```

Fix: say what was done ("Claim sent"), give the reference, and keep one primary Button; the other is outline.
