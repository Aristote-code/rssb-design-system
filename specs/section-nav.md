# Section nav: rules for agents

Facts (props, values, tokens) are in [section-nav.spec.json](section-nav.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/section-nav.tsx` to `components/ui/section-nav.tsx` unchanged (it uses the RSSB Badge and Icon), then:

```tsx
import { SectionNav } from "@/components/ui/section-nav";

export function CaseSections() {
  return (
    <SectionNav
      title="Case sections"
      items={[
        { id: "summary", label: "Summary" },
        { id: "medical", label: "Medical reports" },
        { id: "decision", label: "Decision" },
      ]}
      className="lg:sticky lg:top-24 lg:self-start"
    />
  );
}
```

## Rules

1. **Where.** One long page with three or more sections people move between: a claims officer's case review, an application check, a long public guide. Pages showing one panel at a time use Tabs; moving between pages is the Side navigation.
2. **Sections.** Every section has an `id` and a heading; `items` are in page order and each `label` is the heading word for word.
3. **Keep it in view.** Put the rail in a column with `lg:sticky lg:top-24 lg:self-start`. Set `offset` to the height of sticky headers above the sections plus a little (default 96 under the TopBar). Sections scrolling in a panel need `scrollRoot`.
4. **Look.** `fill` (default) beside a case review; `line` beside a reading page. One look per product.
5. **Phones.** Keep `layout="auto"`: below 1024 the rail becomes a row that scrolls sideways, at the top of the content.
6. **Counts.** Only where the number helps (documents attached, issues to fix); `countTone="error"` for problems.
7. **Never restyle.** `className` is for layout only (sticky, width, margin).

## Good examples

### Beside a case review

```tsx
import { SectionNav } from "@/components/ui/section-nav";

export function CaseReviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-24 lg:grid-cols-[auto_1fr]">
      <SectionNav
        title="Case sections"
        items={[
          { id: "summary", label: "Summary", icon: "document-text" },
          { id: "member", label: "Member", icon: "profile-circle" },
          { id: "medical", label: "Medical reports", icon: "health", count: 2 },
          { id: "decision", label: "Decision", icon: "tick-circle" },
        ]}
        className="lg:sticky lg:top-24 lg:w-sidenav-width lg:self-start"
      />
      <div className="flex flex-col gap-32">{children}</div>
    </div>
  );
}
```

### A public guide

```tsx
import { SectionNav } from "@/components/ui/section-nav";

export function PensionGuideRail() {
  return (
    <SectionNav
      variant="line"
      items={[
        { id: "overview", label: "Overview" },
        { id: "who-can-apply", label: "Who can apply" },
        { id: "how-to-apply", label: "How to apply" },
      ]}
      className="lg:sticky lg:top-24 lg:self-start"
    />
  );
}
```

### Issues counted

```tsx
import { SectionNav } from "@/components/ui/section-nav";

export function DeclarationSections() {
  return (
    <SectionNav
      title="Declaration review"
      items={[
        { id: "summary", label: "Summary" },
        { id: "employees", label: "Employees", count: 48 },
        { id: "issues", label: "Issues to fix", count: 3, countTone: "error" },
      ]}
    />
  );
}
```

### Sections in a scrolling panel

```tsx
"use client";

import { useRef } from "react";
import { SectionNav } from "@/components/ui/section-nav";

export function PanelSections({ children }: { children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  return (
    <div className="grid gap-24 lg:grid-cols-[auto_1fr]">
      <SectionNav
        scrollRoot={panel}
        offset={16}
        items={[
          { id: "patient", label: "Patient" },
          { id: "visit", label: "Visit" },
          { id: "services", label: "Services billed" },
        ]}
      />
      <div ref={panel} className="overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
```

## Bad examples, with the fix

### Tabs drawn as a section nav (review only)

```tsx bad
import { SectionNav } from "@/components/ui/section-nav";

export function ProfileTabs({ show }: { show: (id: string) => void }) {
  return (
    <SectionNav
      items={[
        { id: "details", label: "Details" },
        { id: "dependants", label: "Dependants" },
        { id: "history", label: "History" },
      ]}
      onCurrentChange={show}
    />
  );
}
```

Fix: when only one panel shows at a time, use Tabs; the section nav needs every section on the page.

### Labels that do not match the headings (review only)

```tsx bad
import { SectionNav } from "@/components/ui/section-nav";

export function Vague() {
  return (
    <SectionNav
      items={[
        { id: "summary", label: "Section 1" },
        { id: "medical", label: "Section 2" },
        { id: "decision", label: "Section 3" },
      ]}
    />
  );
}
```

Fix: each label is its section's heading, word for word.

### A prop the component does not have

```tsx bad unknown-prop
import { SectionNav } from "@/components/ui/section-nav";

export function Sticky() {
  return <SectionNav sticky items={[{ id: "a", label: "Summary" }, { id: "b", label: "Member" }, { id: "c", label: "Decision" }]} />;
}
```

Fix: keep it in view with `className="lg:sticky lg:top-24 lg:self-start"`.
