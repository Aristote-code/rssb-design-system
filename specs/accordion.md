# Accordion: rules for agents

A stack of headed sections that people open to read: answers to common questions, the details of a benefit, the parts of a claim to review. Every title stays visible; a section's body shows while it is open. `Accordion` holds which sections are open (several by default, or one with `type="single"`) and the look (`separated` boxes or `flush` dividers); each `AccordionItem` is a section with an `AccordionTrigger` title (a button in a heading) and an `AccordionContent` body. Facts (props, values, tokens) are in [accordion.spec.json](accordion.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/accordion.tsx` to `components/ui/accordion.tsx` unchanged, beside `button.tsx` and `icon.tsx` (with `icon-data.ts`), with `docs/lib/cn.ts`, `tokens.css` and the RSSB preset. Then:

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function Example() {
  return (
    <Accordion>
      <AccordionItem value="facilities">
        <AccordionTrigger>Which hospitals accept my card?</AccordionTrigger>
        <AccordionContent>Every RSSB-accredited hospital, health centre and pharmacy.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

## Rules

1. **An accordion or Tabs?** Sections people may read together, or many sections on a phone: an accordion. Views they switch between, one at a time: Tabs. One short "Show more": a link Button, not an accordion of one.
2. **Never hide what people must read.** Eligibility, deadlines, fees and the page's main task stay out of closed sections.
3. **Separated on the page, flush inside a container.** `variant="flush"` inside a Card, a Dialog or a sheet; never a separated box inside a Card.
4. **Titles** are questions or plain topics in sentence case, with no full stop, from the translation files: "Who can I add as a dependant?". Bodies are short paragraphs or lists, with a link to the action, not a Button per section.
5. **Open behaviour.** Every section starts closed; `defaultValue` opens the one most people come for. `type="multiple"` (the default) lets people compare; `type="single"` only for a short set that excludes each other. With four or more sections the component shows Show all sections; set its words with `AccordionTextProvider` (or `text`).
6. **Heading level** by the page outline: `headingLevel` 2, 3 (default) or 4 on each `AccordionItem`.
7. **Icons** (`icon`) on every title or none. The chevron is the component's: never add your own.
8. **Disabled sections** are rare: say why beside them, or leave them out.
9. **Never restyle.** `className` is for layout only (margin, width); colours, padding, radius and the chevron come from the component.

## Good examples

### Questions on a benefit page

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function PensionFaq() {
  return (
    <Accordion>
      <AccordionItem value="age">
        <AccordionTrigger>When can I get my pension?</AccordionTrigger>
        <AccordionContent>From age 60, once you have contributed for at least 15 years.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="abroad">
        <AccordionTrigger>Can I get my pension if I live abroad?</AccordionTrigger>
        <AccordionContent>Yes. It is paid to a bank account in your name, in Rwanda or abroad.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

### Flush inside a card

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function PaymentHelp() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Paying your contributions</CardTitle>
      </CardHeader>
      <Accordion variant="flush">
        <AccordionItem value="when">
          <AccordionTrigger>When is the payment due?</AccordionTrigger>
          <AccordionContent>By the 15th of the month after the salary month.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="late">
          <AccordionTrigger>What happens if I pay late?</AccordionTrigger>
          <AccordionContent>A penalty of 1.5% of the amount due for each month late.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
```

### One open at a time

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function PaymentMethods() {
  return (
    <Accordion type="single" defaultValue="momo">
      <AccordionItem value="momo">
        <AccordionTrigger>Mobile money</AccordionTrigger>
        <AccordionContent>Dial *182# and choose RSSB.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="bank">
        <AccordionTrigger>Bank transfer</AccordionTrigger>
        <AccordionContent>Give your declaration number as the reference.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

### A claim's parts under its heading

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function ClaimSummary() {
  return (
    <section className="grid gap-16">
      <h3 className="m-0 text-feature-bold text-primary">Claim CLM-2026-0142</h3>
      <Accordion defaultValue="treatment">
        <AccordionItem value="patient" headingLevel={4}>
          <AccordionTrigger>Patient details</AccordionTrigger>
          <AccordionContent>Jean Bosco Habimana, RSSB-0042-7781.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="treatment" headingLevel={4}>
          <AccordionTrigger>Treatment</AccordionTrigger>
          <AccordionContent>Outpatient visit at CHUK, RWF 46,500.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
```

### With icons

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function AccountHelp() {
  return (
    <Accordion>
      <AccordionItem value="phone">
        <AccordionTrigger icon="user-edit">How do I update my phone number?</AccordionTrigger>
        <AccordionContent>Go to Profile and choose Phone number.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="password">
        <AccordionTrigger icon="lock">I forgot my password</AccordionTrigger>
        <AccordionContent>Choose Forgot password on the sign-in page.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

### Translated words for Show all sections

```tsx
import { AccordionTextProvider } from "@/components/ui/accordion";

export function KinyarwandaApp({ children }: { children: React.ReactNode }) {
  return (
    <AccordionTextProvider text={{ showAll: "Erekana ibice byose", hideAll: "Hisha ibice byose" }}>
      {children}
    </AccordionTextProvider>
  );
}
```

## Bad examples, with the fix

### Props from another library

```tsx bad unknown-prop unknown-value
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function Faq() {
  return (
    <Accordion allowMultiple variant="bordered">
      <AccordionItem value="a">
        <AccordionTrigger>When can I get my pension?</AccordionTrigger>
        <AccordionContent>From age 60.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

Fix: several open is the default (`type="multiple"`); the boxed look is `variant="separated"`, also the default.

### Hand-built with details and summary

```tsx bad raw-element colour-literal
export function Faq() {
  return (
    <details className="bg-[#f5f4ff]">
      <summary>When can I get my pension?</summary>
      From age 60.
    </details>
  );
}
```

Fix: `Accordion`: it brings the heading, the button, the tokens and find in page.

### The required step hidden in a closed section

```tsx bad
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function ClaimStart() {
  return (
    <Accordion>
      <AccordionItem value="eligibility">
        <AccordionTrigger>Details</AccordionTrigger>
        <AccordionContent>You must submit within 30 days of treatment or the claim is refused.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

Fix (review only): a deadline people must meet is page text, not a closed section, and "Details" says nothing: name the section by its content.
