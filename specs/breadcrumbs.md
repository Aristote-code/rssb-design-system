# Breadcrumbs: rules for agents

Facts (props, values, tokens) are in [breadcrumbs.spec.json](breadcrumbs.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/breadcrumbs.tsx` to `components/ui/breadcrumbs.tsx` unchanged (it uses the RSSB Button, Dropdown menu, Icon and Link), then:

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function ClaimTrail() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem href="/claims">Claims</BreadcrumbItem>
      <BreadcrumbItem href="/claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
      <BreadcrumbItem>Attachments</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

## Rules

1. **Where.** In a product with a side navigation: at the start of the Top bar (`<TopBar breadcrumbs={…} />`), on every page, from 1024; it says where the person is, so the page shows no big title that repeats it. On a public page: directly above the page title (`space-8` above it), on pages two or more levels deep. Never inside a card.
2. **First item.** Products with a side navigation start at the menu's section, then the page ("Applications › Pension applications"); a page the menu opens directly is one item ("Home", "Members"); a record or a step of a flow comes last ("Members › Kamikazi Eliane"). Public pages without one start with "Home", written as a word.
3. **Labels.** The exact title of each page, sentence case; the current item matches the `h1`. Records by their reference or name ("CLM-2026-0142", "Uwimana Marie Claire"), never "Details".
4. **Current page.** The last item, plain text with `aria-current="page"`. Never a link to itself.
5. **Long trails fold before they cut.** More than three items (`maxItems` 3): the first and the last two stay, the middle ones go behind the "more" Button's menu. When the trail still does not fit its line (the Top bar from 1024), more parents fold, down to the first item, more and the last; the last item is cut only then, never below 160, with its whole name kept for screen readers and on hover. Parents keep their whole names.
5b. **Never repeat the title under it.** On a page that shows its own title (a record, a step of a flow, a form) set `parentsOnly`: the trail ends at the parent, which is a link and the way back ("Applications › Possible duplicates", then the title "Possible duplicate member" in the page). On a page with no visible title (every page reached from the menu) the trail ends with the current page.
6. **Two forms, one way back.** Keep `layout="auto"`: the full trail, and below the breakpoint one back link to the parent with its title. In the Top bar the bar sets `collapseBelow="lg"`, so on phones and tablets the short form sits on its own row under the bar. The trail is the page's one way back: the page shows no back link of its own, so the two never show together or disagree.
7. **The trail is true and agrees with the menu.** The menu's section, then the menu's selected item, then the list or page the person came through, then the record or step ("Applications › Pension applications › Possible duplicates"); each parent's words are the title of the page it opens. The side menu's selected item is always one of the trail's levels (folded if need be).
8. **Section icon and siblings.** The first item may carry its menu section's icon (`icon`, the same as in the Side navigation). An item may offer the pages beside it (`siblings`: a small chevron Button opening a menu of them, the current one marked); leave it off unless moving sideways is common.
9. **Not for steps.** Progress through a form or a process is a stepper, not breadcrumbs.
10. **Never restyle.** `className` is for layout only (margin, width). No separators, icons or colours of your own.

## Good examples

### Where you are, in the Top bar

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";
import { TopBar, TopBarSearchTrigger } from "@/components/ui/top-bar";

export function QueueBar() {
  return (
    <TopBar
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbItem href="/applications">Applications</BreadcrumbItem>
          <BreadcrumbItem>Pension applications</BreadcrumbItem>
        </Breadcrumbs>
      }
      search={<TopBarSearchTrigger label="Search by case ID, name or ID number" />}
    />
  );
}
```

### A folded trail with the section icon

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function AssessmentTrail() {
  return (
    <Breadcrumbs collapseBelow="lg">
      <BreadcrumbItem href="/applications" icon="document-text">Applications</BreadcrumbItem>
      <BreadcrumbItem href="/applications/pensions">Pension applications</BreadcrumbItem>
      <BreadcrumbItem href="/cases/INV-2026-0087">INV-2026-0087</BreadcrumbItem>
      <BreadcrumbItem>Book a medical board assessment</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

### The pages beside this one

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function QueueTrail() {
  return (
    <Breadcrumbs collapseBelow="lg">
      <BreadcrumbItem href="/applications" icon="document-text">Applications</BreadcrumbItem>
      <BreadcrumbItem
        siblings={[
          { label: "Pension applications", href: "/applications/pensions", current: true },
          { label: "Occupational hazards", href: "/applications/hazards" },
        ]}
        siblingsLabel="Pages beside Pension applications"
      >
        Pension applications
      </BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

### Above a claim page title

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function AttachmentsHeader() {
  return (
    <header className="grid gap-8">
      <Breadcrumbs>
        <BreadcrumbItem href="/claims">Claims</BreadcrumbItem>
        <BreadcrumbItem href="/claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
        <BreadcrumbItem>Attachments</BreadcrumbItem>
      </Breadcrumbs>
      <h1 className="text-feature-bold text-primary">Attachments</h1>
    </header>
  );
}
```

### An employer editing an employee

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function EditEmployeeTrail() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem href="/employees">Employees</BreadcrumbItem>
      <BreadcrumbItem href="/employees/1199780012345678">Uwimana Marie Claire</BreadcrumbItem>
      <BreadcrumbItem>Edit details</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

### A public page starts with Home

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function PensionTrail() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem href="/">Home</BreadcrumbItem>
      <BreadcrumbItem href="/pensions">Pensions</BreadcrumbItem>
      <BreadcrumbItem>Old-age pension</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

### A deep officer trail folds the middle

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function StatementTrail() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem href="/employers">Employers</BreadcrumbItem>
      <BreadcrumbItem href="/employers/EMP-104233">Kigali Health Supplies Ltd</BreadcrumbItem>
      <BreadcrumbItem href="/employers/EMP-104233/statements">Statements</BreadcrumbItem>
      <BreadcrumbItem href="/employers/EMP-104233/statements/2026">2026</BreadcrumbItem>
      <BreadcrumbItem>October 2026</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

### Translated names

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function FrenchTrail() {
  return (
    <Breadcrumbs lang="fr" text={{ navigation: "Fil d'Ariane", moreLevels: (count) => `Afficher ${count} niveaux de plus` }}>
      <BreadcrumbItem href="/demandes">Demandes de remboursement</BreadcrumbItem>
      <BreadcrumbItem>Pièces justificatives</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

### With a router link

```tsx
import NextLink from "next/link";
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function DependantsTrail() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem asChild>
        <NextLink href="/members/1199780012345678">Mukamana Josiane</NextLink>
      </BreadcrumbItem>
      <BreadcrumbItem>Dependants</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

## Bad examples, with the fix

### A separator prop

```tsx bad unknown-prop
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function SlashTrail() {
  return (
    <Breadcrumbs separator="/">
      <BreadcrumbItem href="/claims">Claims</BreadcrumbItem>
      <BreadcrumbItem>CLM-2026-0142</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

Fix: leave it out. The separator is always the chevron-right icon.

### Restyled links

```tsx bad colour-literal
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function BlueTrail() {
  return (
    <Breadcrumbs className="text-[#3725c7]">
      <BreadcrumbItem href="/claims">Claims</BreadcrumbItem>
      <BreadcrumbItem>CLM-2026-0142</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

Fix: leave the colours to the component: ancestors text-secondary, the current page text-primary.

### A process drawn as breadcrumbs (review only)

```tsx bad
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function RegistrationSteps() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem href="/register/documents">Upload documents</BreadcrumbItem>
      <BreadcrumbItem href="/register/details">Registration</BreadcrumbItem>
      <BreadcrumbItem>Review</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

Fix: steps through a form are a stepper. Breadcrumbs show where a page sits in the product, not how far through a task someone is.

### A generic label (review only)

```tsx bad
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function VagueTrail() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem href="/claims">Claims</BreadcrumbItem>
      <BreadcrumbItem>Details</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

Fix: name the record: `<BreadcrumbItem>CLM-2026-0142</BreadcrumbItem>`, matching the page's `h1`.

### The landmark and more-levels names in their own props

```tsx bad unknown-prop
import { Breadcrumbs, BreadcrumbItem } from "@/components/ui/breadcrumbs";

export function ClaimTrail() {
  return (
    <Breadcrumbs lang="fr" label="Fil d'Ariane" moreLabel="Afficher {count} niveaux de plus">
      <BreadcrumbItem href="/demandes">Demandes</BreadcrumbItem>
      <BreadcrumbItem>CLM-2026-0142</BreadcrumbItem>
    </Breadcrumbs>
  );
}
```

Fix: `` text={{ navigation: "Fil d'Ariane", moreLevels: (count) => `Afficher ${count} niveaux de plus` }} ``. `label`, `moreLabel`, `moreLabelOne` and BreadcrumbItem's `currentLabel` still work for one release.
