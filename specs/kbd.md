# Kbd: rules for agents

One keyboard key drawn as a small chip, in a shortcut hint ("⌘K" in the search field) or in help text ("Press Esc to close"). Facts (props, values, tokens) are in [kbd.spec.json](kbd.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/kbd.tsx` to `components/ui/kbd.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css` and the RSSB preset, and nothing to install), then:

```tsx
import { Kbd } from "@/components/ui/kbd";

export function CloseHint() {
  return (
    <p className="text-caption-regular text-secondary">
      Press <Kbd>Esc</Kbd> to close
    </p>
  );
}
```

## Rules

1. **A key, not a control.** Kbd names a key; it is never a button, a link, a status or a tag. A shortcut is always a second way to do something that also has a visible control.
2. **One key per chip,** 4 apart (`flex items-center gap-4`). A chord the product always writes together may be one chip (`⌘K`, as in the Top bar search). Keys pressed one after the other are joined by the word "then".
3. **Write the key as the keyboard prints it:** Ctrl, Esc, Enter, Tab, a letter in capitals. Use the symbols ⌘ ⇧ ⌥ ⌃ ↵ ⌫ ↑ ↓ ← →: a chip whose text is one symbol reads its word ("Command", "Shift"). Pass the translated words through `text`.
4. **Show the key the person has:** ⌘ on Apple devices, Ctrl elsewhere, never both. Work it out once on the client, as the Top bar search does.
5. **Size:** `md` (the default, 24 tall) in help text, the search field and the command menu; `sm` (20 tall) in a dense row: a menu item, a list of shortcuts.
6. **Inside a control that already says its shortcut** (`aria-keyshortcuts` on the search button or a command menu item), hide the chips with `aria-hidden="true"` so the keys are not read twice.
7. **Never restyle.** `className` is for layout only (margin, `hidden sm:inline-flex`). The chip has no fill so it sits on a highlighted menu row; never give it one.

## Good examples

### Help text

```tsx
import { Kbd } from "@/components/ui/kbd";

export function PrintHint() {
  return (
    <p className="text-content-regular text-primary">
      Press <Kbd>Ctrl</Kbd> <Kbd>P</Kbd> to print your statement.
    </p>
  );
}
```

### The keys of a results list

```tsx
import { Kbd } from "@/components/ui/kbd";

export function ResultsKeys() {
  return (
    <div aria-hidden="true" className="flex flex-wrap items-center gap-16 text-caption-regular text-secondary">
      <span className="flex items-center gap-4">
        <Kbd size="sm">↑</Kbd>
        <Kbd size="sm">↓</Kbd> to move
      </span>
      <span className="flex items-center gap-4">
        <Kbd size="sm">↵</Kbd> to open
      </span>
      <span className="flex items-center gap-4">
        <Kbd size="sm">Esc</Kbd> to close
      </span>
    </div>
  );
}
```

### A list of shortcuts for claims officers

```tsx
import { Kbd } from "@/components/ui/kbd";

export function QueueShortcuts() {
  return (
    <dl className="flex flex-col gap-12">
      <div className="flex items-center justify-between gap-16">
        <dt className="text-caption-regular text-primary">Next case in the queue</dt>
        <dd className="flex items-center gap-4">
          <Kbd size="sm">J</Kbd>
        </dd>
      </div>
      <div className="flex items-center justify-between gap-16">
        <dt className="text-caption-regular text-primary">Go to the claims queue</dt>
        <dd className="flex items-center gap-4 text-caption-regular text-secondary">
          <Kbd size="sm">G</Kbd> then <Kbd size="sm">C</Kbd>
        </dd>
      </div>
    </dl>
  );
}
```

### Translated symbol names

```tsx
import { Kbd } from "@/components/ui/kbd";

export function SearchHintFr() {
  return (
    <p lang="fr" className="flex items-center gap-4 text-caption-regular text-secondary">
      <Kbd text={{ "⌘": "Commande" }}>⌘</Kbd>
      <Kbd>K</Kbd> Rechercher
    </p>
  );
}
```

### Hidden inside a control that announces its shortcut

```tsx
import { Kbd } from "@/components/ui/kbd";

export function ShortcutChip() {
  return (
    <Kbd aria-hidden="true" className="hidden sm:inline-flex">
      ⌘K
    </Kbd>
  );
}
```

### A chord written as one chip

```tsx
import { Kbd } from "@/components/ui/kbd";

export function SearchShortcut() {
  return <Kbd>⌘K</Kbd>;
}
```

## Bad examples, with the fix

### Restyled with a literal colour

```tsx bad colour-literal
import { Kbd } from "@/components/ui/kbd";

export function Shortcut() {
  return <Kbd className="bg-[#f4f4f5]">K</Kbd>;
}
```

Fix: `<Kbd>K</Kbd>`. The chip has no fill of its own; its edge and key colour come from the component in both themes.

### A size that does not exist

```tsx bad unknown-value
import { Kbd } from "@/components/ui/kbd";

export function Shortcut() {
  return <Kbd size="lg">Esc</Kbd>;
}
```

Fix: `size="md"` (the default, 24 tall) or `size="sm"` (20).

### A keys array instead of one chip per key

```tsx bad unknown-prop
import { Kbd } from "@/components/ui/kbd";

export function Shortcut() {
  return <Kbd keys={["Ctrl", "K"]} />;
}
```

Fix: one Kbd per key, 4 apart: `<Kbd>Ctrl</Kbd> <Kbd>K</Kbd>`.

### Both platforms at once (review only)

```tsx bad
import { Kbd } from "@/components/ui/kbd";

export function Shortcut() {
  return (
    <span className="flex items-center gap-4">
      <Kbd>⌘</Kbd> / <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>
    </span>
  );
}
```

Fix: show the key the person has: `<Kbd>⌘</Kbd> <Kbd>K</Kbd>` on Apple devices, `<Kbd>Ctrl</Kbd> <Kbd>K</Kbd>` elsewhere.
