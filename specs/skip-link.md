# Skip link: rules for agents

The first thing a keyboard reaches on a page: "Skip to main content", hidden until focused, moving focus past the navigation to the page's main region. Facts (props, values, tokens) are in [skip-link.spec.json](skip-link.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/skip-link.tsx` to `components/ui/skip-link.tsx` unchanged (it needs `button.tsx`), then:

```tsx
import { SkipLink } from "@/components/ui/skip-link";

export function PageStart() {
  return <SkipLink href="#main" />;
}
```

## Rules

1. **The App shell draws it.** Inside `AppShell` never add your own; place `SkipLink` yourself only on a page without the shell.
2. **First in the page,** before the logo, the navigation and the top bar: the first Tab lands on it.
3. **It points at the one `<main>`:** `href="#main"` and `<main id="main" tabIndex={-1}>`, so focus, not only the scroll, moves there.
4. **One per page.** No "Skip to navigation" or a list of skip links; landmarks do that job.
5. **Words from the translation files:** "Skip to main content", "Simbukira ku bikubiyemo", "Aller au contenu principal". Never "Skip" alone.
6. **Never restyle or show it at rest.** It is hidden until focused and drawn as a primary Button when it is; `className` is layout only.

## Good examples

### A page without the App shell

```tsx
import { SkipLink } from "@/components/ui/skip-link";

export function PrintableStatement({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipLink href="#main" />
      <header className="border-0 border-b border-solid border-default bg-surface p-16">
        <p className="m-0 text-content-bold text-primary">RSSB</p>
      </header>
      <main id="main" tabIndex={-1} className="p-24">
        {children}
      </main>
    </>
  );
}
```

### In Kinyarwanda

```tsx
import { SkipLink } from "@/components/ui/skip-link";

export function SkipRw() {
  return (
    <SkipLink href="#main" lang="rw">
      Simbukira ku bikubiyemo
    </SkipLink>
  );
}
```

### In French

```tsx
import { SkipLink } from "@/components/ui/skip-link";

export function SkipFr() {
  return (
    <SkipLink href="#main" lang="fr">
      Aller au contenu principal
    </SkipLink>
  );
}
```

### A main region with its own id

```tsx
import { SkipLink } from "@/components/ui/skip-link";

export function KioskPage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipLink href="#kiosk-content" />
      <main id="kiosk-content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
```

## Bad examples, with the fix

### Restyled link

```tsx bad colour-literal
import { SkipLink } from "@/components/ui/skip-link";

export function Restyled() {
  return <SkipLink href="#main" className="bg-[#ffdd00]" />;
}
```

Fix: leave the look to the component; it is a primary Button when focused.

### A prop the link does not have

```tsx bad unknown-prop
import { SkipLink } from "@/components/ui/skip-link";

export function Visible() {
  return <SkipLink href="#main" visible />;
}
```

Fix: it shows when it has focus; never at rest.

### A second skip link inside the App shell (review only)

```tsx bad
import { AppShell } from "@/components/ui/app-shell";
import { SkipLink } from "@/components/ui/skip-link";
import { TopBar } from "@/components/ui/top-bar";

export function Doubled() {
  return (
    <AppShell variant="public" topBar={<TopBar />}>
      <SkipLink href="#main" />
      <p>Check a statement</p>
    </AppShell>
  );
}
```

Fix: the App shell already draws the skip link first; remove the second one.
