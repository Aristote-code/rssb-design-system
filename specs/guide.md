# Guide: rules for agents

Facts (props, values, tokens) are in [guide.spec.json](guide.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/guide.tsx` to `components/ui/guide.tsx` unchanged (with `button.tsx`, `input.tsx`, `field.tsx`, `icon.tsx` and `icon-data.ts` beside it), then put one `Guide` at the app's root:

```tsx
"use client";

import { usePathname, useRouter } from "next/navigation";
import { Guide, type GuidePlan } from "@/components/ui/guide";

function planFor(key: string, push: (href: string) => void): GuidePlan | null {
  if (key !== "new-claim") return null;
  return {
    key,
    goal: key,
    name: "New claim",
    steps: [
      { id: "menu", target: 'nav a[href="/claims"]', say: "Claims is right here: give it a click.", waitFor: "click", takeMeThere: { run: () => push("/claims") } },
      { id: "new", target: '[data-guide="new-claim"]', say: "Start your claim here.", waitFor: "click", path: "/claims" },
    ],
  };
}

export function AppGuide({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <Guide pathname={pathname} resolvePlan={(key) => planFor(key, router.push)} suggestions={[{ label: "Make a claim", plan: "new-claim" }]}>
      {children}
    </Guide>
  );
}
```

## When to use it

- A person asks where something is, or a product wants to show the way to one task ("Make a claim", "Download a statement"). The Guide shows them where to click; it does not do it for them.
- Not for explaining one control (a Tooltip or an Info tip), for a panel the person opens (a Popover), or for finding a page by typing (the Command menu).

## Rules

1. **A goal, not a tour.** It says only what to do now, in one short, warm sentence ("Claims is right here: give it a click."); never a step count, a Next button or a paragraph.
2. **One target per step**: the one control to press or the one heading to read. Prefer the attributes the system already writes (`data-rssb`, ids, link addresses); add `data-guide="…"` only where nothing stable exists.
3. **Wait for the person's own action.** A place is reached on their click (`waitFor: "click"`), the page they reach (`"route"`) or the section in view (`"visible"`), never on a timer.
4. **Stay with them when they wander.** A press on something else, another page, the pointer resting elsewhere or the target scrolled away brings the orb beside them once, to name what happened and offer the way back ("That's Radio, not Checkbox. Want me to take you back?", Show me / I'll stay). It never chases the pointer and never nags after I'll stay.
5. **Never cover the target.** The orb sits beside it and the cloud on its far side; the guide places both and never dims the page.
6. **Never press anything for the person.** It goes somewhere for them only when they say "take me there". Never on a payment, a deletion or a submission: point at Pay, Delete or Send and stop there.
7. **Always a way to stop**: Stop in the cloud, Escape, saying stop, a new request, or I'll stay.
8. **Works by press, keyboard and touch**: the panel opens from its launcher on press, Enter or Space (without a panel, the ask box opens on press and keyboard focus), never on hover alone.
14. **A home, when the product wants one.** Pass `panel` a [Guide panel](guide-panel.md): a launcher that opens a panel the orb leaps out of when the person asks; the panel folds away and the launcher hides while the orb helps, so no empty ring covers the page; it comes back when the goal ends.
9. **Say so when it does not know**: `understand` returns `{ none: true }` or three choices, never a guess.
10. **Never restyle.** The orb, the bubble and the beam come from the component; `renderOrb` replaces only the orb's drawing.
11. **Words** come from the translation files through `words`; sentence case, no full stop on buttons.
12. **Stay for the whole flow.** A plan may list several waypoints (each step names its waypoint and may be optional, for a control a page may lack); between them the orb waits beside the section the person is reading, and at the end it says the plan's closing line, asks "Anything else?" and goes home after a quiet moment.
13. **A judge, when the product has one.** `judge` answers a moment that is not obviously fine (another page, a press on something else, the pointer settled far away) within 2.5 seconds, or returns null and the guide's own sentence is used at once. It speaks only when sure, never twice the same, and stays quiet after I'll stay. `watch` records what the person does only while the guide is with them, never what they type into a form, and forgets it when the guide goes home.

## Good examples

### A suggestion that starts a plan on this page

```tsx
"use client";

import { Guide } from "@/components/ui/guide";

export function StatementGuide({ pathname, children }: { pathname: string; children: React.ReactNode }) {
  return (
    <Guide
      pathname={pathname}
      resolvePlan={(key) =>
        key === "download"
          ? { key, name: "your statement", steps: [{ id: "download", target: '[data-guide="download"]', say: "Your statement is right here.", waitFor: "click" }] }
          : null
      }
      suggestions={[{ label: "Download a statement", plan: "download" }]}
    >
      {children}
    </Guide>
  );
}
```

### A button that asks the guide

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { useGuide } from "@/components/ui/guide";

export function HelpWithClaims() {
  const guide = useGuide();
  return (
    <Button variant="outline" onClick={() => guide?.start("new-claim")}>
      Show me how to claim
    </Button>
  );
}
```

### Saying so when nothing matches

```tsx
import type { GuideAnswer } from "@/components/ui/guide";

const TASKS: Record<string, string> = { claim: "new-claim", statement: "download" };

export function understand(text: string): GuideAnswer {
  const word = Object.keys(TASKS).find((w) => text.toLowerCase().includes(w));
  return word ? { plan: TASKS[word] } : { none: true };
}
```

### The orb's states in a design review

```tsx
import { GuideOrb } from "@/components/ui/guide";

export function OrbReview() {
  return (
    <div className="flex flex-wrap gap-32 rounded-lg bg-surface p-24">
      <GuideOrb state="resting" />
      <GuideOrb state="pointing" look={{ x: 1, y: 0 }} />
      <GuideOrb state="pleased" />
    </div>
  );
}
```

## Bad examples, with the fix

### Restyling the orb

```tsx bad colour-literal
import { GuideOrb } from "@/components/ui/guide";

export function GlowingOrb() {
  return <GuideOrb state="resting" className="bg-[#7c3aed] shadow-[0_0_24px_#a78bfa]" />;
}
```

Fix: the orb is solid indigo from the tokens; no glow, no gradient. To change the look, pass `renderOrb` to `Guide`.

### A step the guide does for the person, on a payment

```tsx bad unknown-prop
import { Guide } from "@/components/ui/guide";

export function PayGuide({ children }: { children: React.ReactNode }) {
  return (
    <Guide pathname="/pay" autoClick resolvePlan={() => null}>
      {children}
    </Guide>
  );
}
```

Fix: there is no auto-click. The person presses Pay themselves; never take them through a payment, a deletion or a submission.
