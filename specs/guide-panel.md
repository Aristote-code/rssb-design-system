# Guide panel: rules for agents

Facts (props, values, tokens) are in [guide-panel.spec.json](guide-panel.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/guide-panel.tsx` to `components/ui/guide-panel.tsx` unchanged, beside `guide.tsx` (the Guide engine) and `icon.tsx` with `icon-data.ts`, then pass it to the Guide's `panel` slot:

```tsx
"use client";

import { usePathname, useRouter } from "next/navigation";
import { Guide, type GuidePlan } from "@/components/ui/guide";
import { GuidePanel, type GuideFlowItem } from "@/components/ui/guide-panel";

const flows: GuideFlowItem[] = [{ label: "Make a claim", hint: "From the menu to the claim form", plan: "new-claim" }];

function planFor(key: string, push: (href: string) => void): GuidePlan | null {
  if (key !== "new-claim") return null;
  return { key, name: "New claim", steps: [{ id: "menu", target: 'nav a[href="/claims"]', say: "Claims is right here: give it a click.", waitFor: "click", takeMeThere: { run: () => push("/claims") } }] };
}

export function AppGuide({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <Guide pathname={pathname} resolvePlan={(key) => planFor(key, router.push)} panel={(slot) => <GuidePanel {...slot} flows={flows} />}>
      {children}
    </Guide>
  );
}
```

## When to use it

- The helper's home in a product that has the Guide: one launcher at the bottom end corner, a panel to ask, pick a suggestion, search, start a flow or see what changed. When the person asks, the orb leaps out to what they need and the panel folds away.
- Not a chat with a support team, a ticket form or a feedback form: on a site without a server those would be dead buttons. Not a product's own side panel (a Drawer) or a page search (the Command menu).

## Rules

1. **Every row starts a goal.** A suggestion, a flow, a search result and an update each name a plan key; the orb goes with the person. A row that only opens a link is a link, not a helper row.
2. **Small while it helps.** The panel folds the moment the orb leaps out; while it is helping, the orb, its bubble and the beam are all there is. The launcher hides while the orb is away (an empty ring in the corner covers the page's own controls) and comes back when the goal ends: Stop, Escape, saying stop, or the plan's end.
3. **Only what works.** Search, flows, updates and the rule-based understanding work without a server; with the Guide's `understand` the ask field uses it.
4. **Its own look.** The dark helper surface by default (`surface="inverse"`), the light one (`"raised"`) when the product prefers; one token gradient behind the orb (`bg-gradient-guide`); never an image, noise, a glow, gradient text or an emoji.
5. **A plain greeting.** "How can I help?", or with a first name from the product (`name`): "Hi Aline. How can I help?".
6. **Words from the translation files** through `text`; everything wraps, nothing is cut, nothing has a fixed width.
7. **Non-modal.** Focus goes to the ask field when it opens, Escape closes it and returns focus to the launcher, the page stays usable and is never dimmed.
8. **Updates are real.** Date, title, one line, a plan that shows the change; newest first. The dot shows until the person opens the tab.

## Good examples

### The panel with flows and updates

```tsx
"use client";

import { Guide } from "@/components/ui/guide";
import { GuidePanel, type GuideUpdate } from "@/components/ui/guide-panel";

const updates: GuideUpdate[] = [{ id: "statements", date: "2026-11-30", title: "Statements by month", line: "Pick any months for your statement.", plan: "statement" }];

export function MemberGuide({ pathname, children }: { pathname: string; children: React.ReactNode }) {
  return (
    <Guide pathname={pathname} resolvePlan={() => null} panel={(slot) => <GuidePanel {...slot} updates={updates} />}>
      {children}
    </Guide>
  );
}
```

### A greeting with the person's first name, in French

```tsx
"use client";

import { Guide } from "@/components/ui/guide";
import { GuidePanel } from "@/components/ui/guide-panel";

export function FrenchGuide({ pathname, firstName, children }: { pathname: string; firstName: string; children: React.ReactNode }) {
  return (
    <Guide pathname={pathname} resolvePlan={() => null} panel={(slot) => <GuidePanel {...slot} name={firstName} text={{ greeting: "Comment puis-je vous aider ?", greetingNamed: "Bonjour {name}. Comment puis-je vous aider ?" }} />}>
      {children}
    </Guide>
  );
}
```

### Search for help from the product's own pages

```tsx
"use client";

import { Guide } from "@/components/ui/guide";
import { GuidePanel, type GuideSearchResult } from "@/components/ui/guide-panel";

const PAGES = [{ title: "Claims", href: "/claims" }, { title: "Statements", href: "/statements" }];
const search = (q: string): GuideSearchResult[] => PAGES.filter((p) => p.title.toLowerCase().includes(q.toLowerCase())).map((p) => ({ title: p.title, plan: `go|${p.href}` }));

export function SearchGuide({ pathname, children }: { pathname: string; children: React.ReactNode }) {
  return (
    <Guide pathname={pathname} resolvePlan={() => null} panel={(slot) => <GuidePanel {...slot} search={search} />}>
      {children}
    </Guide>
  );
}
```

### The panel standing still in a design review

```tsx
import { GuidePanelSample } from "@/components/ui/guide-panel";

export function PanelReview() {
  return (
    <div className="flex flex-wrap gap-32 rounded-lg bg-page p-24">
      <GuidePanelSample surface="inverse" suggestions={[{ label: "Make a claim", hint: "Start a new claim", plan: "new-claim" }]} />
      <GuidePanelSample surface="raised" tab="help" flows={[{ label: "Make a claim", plan: "new-claim" }]} />
    </div>
  );
}
```

## Bad examples, with the fix

### A header of its own, with a hand-made gradient

```tsx bad colour-literal
export function HelperHeader() {
  return (
    <div className="rounded-xl bg-[#3b0764] p-24">
      <h2 className="m-0 text-highlight-medium text-on-guide">Hey there! How can we help?</h2>
    </div>
  );
}
```

Fix: the panel draws its header (the orb, the greeting, the token gradient `bg-gradient-guide`); pass the greeting through `text`, without an emoji or an exclamation.

### A chat with a team the site cannot answer

```tsx bad unknown-prop
import { GuidePanel } from "@/components/ui/guide-panel";

export function SupportPanel() {
  return <GuidePanel teamChat="/api/support" />;
}
```

Fix: there is no team chat. The panel starts goals; Messages shows the person's exchange with the helper in this visit only.
