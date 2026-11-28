# Tabs: rules for agents

Views of one thing that people switch between without leaving the page: the overview, contributions and claims of one member record; the profile, security and notifications of an account. One view shows at a time. `Tabs` holds the chosen tab and the orientation; `TabsList` (role tablist, named with `aria-label`) holds the `TabsTrigger` tabs; each `TabsContent` is the view of the tab with the same `value`. Facts (props, values, tokens) are in [tabs.spec.json](tabs.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/tabs.tsx` to `components/ui/tabs.tsx` unchanged, beside `badge.tsx` and `icon.tsx` (with `icon-data.ts`), with `docs/lib/cn.ts`, `tokens.css` and the RSSB preset; nothing to install. Then:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Example() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Member record">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="contributions">Contributions</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Member since March 2014.</TabsContent>
      <TabsContent value="contributions">RWF 1,284,000 paid in 2026.</TabsContent>
    </Tabs>
  );
}
```

## Rules

1. **Tabs, a Segmented control or the side navigation?** Different content in each view, one view at a time: Tabs. The same content drawn differently (Month or Year, List or Map): a Segmented control. Pages of the product, with their own URL: the side navigation. Sections people may want to read together, or many sections on a phone: an Accordion. Steps of a process: a stepper, never tabs.
2. **Name the list** with `aria-label` on `TabsList` ("Member record", "Settings"), or with `aria-labelledby` on the visible heading above it.
3. **Two to seven tabs.** Labels are nouns in sentence case, one to three words, from the translation files, most used first. Horizontal tabs never wrap: when they do not fit (phones) the list scrolls sideways and keeps the chosen tab in view.
4. **Horizontal by default.** `orientation="vertical"` for settings, five or more sections, or labels too long for a row; the column sits beside the panel and above it below the sm breakpoint.
5. **One `TabsContent` per `TabsTrigger`,** with the same `value`. Panels that are not chosen stay mounted and hidden, so what was typed in them stays. Never split one form across tabs: people miss the fields in hidden views.
6. **Choosing a tab never submits or navigates.** To keep the chosen tab in the URL, control it: `value` and `onValueChange`. `activation="manual"` only when choosing a tab loads data.
7. **Counts** only for things waiting in that view: `count={3}`, with `countLabel="3 new"` when the number needs words. Leave it out at zero. Icons (`icon`) on every tab or none.
8. **Disabled tabs** are rare: say why beside the list (`aria-describedby`), or leave the tab out.
9. **Never restyle.** `className` on `Tabs` is for layout only (margin, width); colours, heights, the bar and the focus ring come from the component.

## Good examples

### A member record

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function MemberRecord() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Member record">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="contributions">Contributions</TabsTrigger>
        <TabsTrigger value="claims" count={2}>Claims</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Member since March 2014, employed by Kigali Logistics Ltd.</TabsContent>
      <TabsContent value="contributions">RWF 1,284,000 paid in 2026.</TabsContent>
      <TabsContent value="claims">2 claims in review.</TabsContent>
      <TabsContent value="documents">National ID and 3 statements.</TabsContent>
    </Tabs>
  );
}
```

### Settings as vertical tabs

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function AccountSettings() {
  return (
    <Tabs defaultValue="profile" orientation="vertical">
      <TabsList aria-label="Settings">
        <TabsTrigger value="profile" icon="user">Profile</TabsTrigger>
        <TabsTrigger value="security" icon="lock">Security</TabsTrigger>
        <TabsTrigger value="notifications" icon="notification">Notifications</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">Your name, phone number and address.</TabsContent>
      <TabsContent value="security">Your password and the phones that can sign in.</TabsContent>
      <TabsContent value="notifications">Which messages we send you by SMS and email.</TabsContent>
    </Tabs>
  );
}
```

### Named by the heading above

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ClaimReview() {
  return (
    <section className="grid gap-16">
      <h2 id="claim-title" className="m-0 text-heading-4 text-primary">Claim CLM-2026-0142</h2>
      <Tabs defaultValue="patient">
        <TabsList aria-labelledby="claim-title">
          <TabsTrigger value="patient">Patient</TabsTrigger>
          <TabsTrigger value="attachments" count={3} countLabel="3 files">Attachments</TabsTrigger>
        </TabsList>
        <TabsContent value="patient">Jean Bosco Habimana, RSSB-0042-7781.</TabsContent>
        <TabsContent value="attachments">Invoice, prescription and medical report.</TabsContent>
      </Tabs>
    </section>
  );
}
```

### Controlled, kept in the URL

```tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function EmployerFile() {
  const router = useRouter();
  const tab = useSearchParams().get("tab") ?? "employees";
  return (
    <Tabs value={tab} onValueChange={(next) => router.replace(`?tab=${next}`)}>
      <TabsList aria-label="Employer file">
        <TabsTrigger value="employees">Employees</TabsTrigger>
        <TabsTrigger value="declarations">Declarations</TabsTrigger>
      </TabsList>
      <TabsContent value="employees">48 registered employees.</TabsContent>
      <TabsContent value="declarations">November 2026 is due on 15 December.</TabsContent>
    </Tabs>
  );
}
```

### A panel that loads data

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Statements({ onYear }: { onYear: (year: string) => void }) {
  return (
    <Tabs defaultValue="2026" activation="manual" onValueChange={onYear}>
      <TabsList aria-label="Contribution statement">
        <TabsTrigger value="2026">2026</TabsTrigger>
        <TabsTrigger value="2025">2025</TabsTrigger>
      </TabsList>
      <TabsContent value="2026">RWF 1,284,000.</TabsContent>
      <TabsContent value="2025">RWF 1,392,000.</TabsContent>
    </Tabs>
  );
}
```

### A disabled tab with its reason

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Pension() {
  return (
    <div className="grid gap-8">
      <Tabs defaultValue="contributions">
        <TabsList aria-label="Pension">
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
          <TabsTrigger value="payments" disabled aria-describedby="payments-why">Payments</TabsTrigger>
        </TabsList>
        <TabsContent value="contributions">16 years and 4 months.</TabsContent>
        <TabsContent value="payments">No payments yet.</TabsContent>
      </Tabs>
      <p id="payments-why" className="m-0 text-caption-regular text-muted">Payments opens when your pension starts.</p>
    </div>
  );
}
```

## Bad examples, with the fix

### Props from another library

```tsx bad unknown-prop
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Record() {
  return (
    <Tabs activeKey="overview" variant="pills">
      <TabsList aria-label="Member record">
        <TabsTrigger value="overview">Overview</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Member since 2014.</TabsContent>
    </Tabs>
  );
}
```

Fix: `defaultValue="overview"` (or `value`); the look comes from `orientation`, there is no `variant`.

### Hand-built tabs

```tsx bad raw-element colour-literal
export function Record() {
  return (
    <div>
      <button className="border-b-2 border-[#3725c7]">Overview</button>
      <button>Contributions</button>
    </div>
  );
}
```

Fix: `Tabs`, `TabsList`, `TabsTrigger` and `TabsContent`: they bring the roles, the keyboard and the tokens.

### Tabs as the steps of a form

```tsx bad
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ClaimForm() {
  return (
    <Tabs defaultValue="patient">
      <TabsList aria-label="New claim">
        <TabsTrigger value="patient">1. Patient</TabsTrigger>
        <TabsTrigger value="treatment">2. Treatment</TabsTrigger>
        <TabsTrigger value="submit">3. Submit</TabsTrigger>
      </TabsList>
      <TabsContent value="patient">...</TabsContent>
      <TabsContent value="treatment">...</TabsContent>
      <TabsContent value="submit">...</TabsContent>
    </Tabs>
  );
}
```

Fix (review only): a process in steps is one page per step with Continue, or a stepper. Fields in hidden tabs get missed.
