# Tooltip: rules for agents

A short text label that appears when a control is hovered or focused, such as the name of an icon-only button. Facts (props, values, tokens) are in [tooltip.spec.json](tooltip.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/tooltip.tsx` to `components/ui/tooltip.tsx` unchanged (it needs `@radix-ui/react-tooltip`, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";

export function Example() {
  return (
    <Tooltip content="Download statement">
      <Button variant="ghost" iconOnly aria-label="Download statement">
        <Icon name="document-download" />
      </Button>
    </Tooltip>
  );
}
```

## Rules

1. **Name icon-only controls,** with the same words as their `aria-label`, or add one short detail to a labelled control. The tooltip never replaces `aria-label`.
2. **Short plain text:** a few words, sentence case, no full stop; one short sentence at most.
3. **Never interactive.** No link, button or field inside; content to press or read at length is a Popover.
4. **Never essential.** Touch screens do not show tooltips. Required information goes on the page; form help is the field's hint.
5. **Only on focusable triggers:** a Button or a link. Never on plain text, a disabled Button or a Badge.
6. **Groups share a provider; a toolbar shares one tip.** Wrap a navigation in `TooltipProvider`, so after the first tooltip the next opens at once. Wrap a row of like controls (a toolbar of icon-only Buttons) in `TooltipGroup`: one tip glides from one control to the next (place and size ease over `duration-fast`, the arrow slides, the words fade in; nothing moves under reduced motion). Only a toolbar, a Chart's marks and a MonthStatus's months glide: never a tip that jumps across the page.
7. **One look, one size.** No variant, size or colour props; `side` and `align` only set the position.
8. **Translations.** The words come from the translation files; set `lang` when they differ from the page.
9. **`arrow`** points the tooltip at its trigger, as Popover and HoverCard do. The info mark after a label is an [InfoTip](info-tip.md), not a Tooltip you wire yourself.

## Good examples

### An icon-only action

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";

export function DownloadReceipt({ id }: { id: string }) {
  return (
    <Tooltip content={`Download receipt ${id}`}>
      <Button variant="ghost" size="sm" iconOnly aria-label={`Download receipt ${id}`}>
        <Icon name="document-download" />
      </Button>
    </Tooltip>
  );
}
```

### Toolbar with one shared tip

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip, TooltipGroup } from "@/components/ui/tooltip";

export function ClaimToolbar() {
  return (
    <TooltipGroup>
      <div role="toolbar" aria-label="Claim CLM-2026-0142" className="flex gap-4">
        <Tooltip content="View claim" side="bottom" arrow>
          <Button variant="ghost" iconOnly aria-label="View claim">
            <Icon name="eye" />
          </Button>
        </Tooltip>
        <Tooltip content="Print claim" side="bottom" arrow>
          <Button variant="ghost" iconOnly aria-label="Print claim">
            <Icon name="printer" />
          </Button>
        </Tooltip>
      </div>
    </TooltipGroup>
  );
}
```

### Detail on a labelled button

```tsx
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

export function ExportMembers() {
  return (
    <Tooltip content="CSV file, up to 10,000 rows">
      <Button variant="secondary" leadingIcon="export">
        Export members
      </Button>
    </Tooltip>
  );
}
```

### Collapsed navigation

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";

export function ClaimsLink() {
  return (
    <Tooltip content="Claims" side="right">
      <Button asChild variant="ghost" iconOnly aria-label="Claims">
        <a href="/claims">
          <Icon name="receipt-text" />
        </a>
      </Button>
    </Tooltip>
  );
}
```

### Copy member ID

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";

export function CopyMemberId() {
  return (
    <Tooltip content="Copy member ID">
      <Button variant="ghost" size="sm" iconOnly aria-label="Copy member ID">
        <Icon name="copy" />
      </Button>
    </Tooltip>
  );
}
```

### French

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";

export function Telecharger() {
  return (
    <Tooltip content="Télécharger le relevé" lang="fr">
      <Button variant="outline" iconOnly aria-label="Télécharger le relevé" lang="fr">
        <Icon name="document-download" />
      </Button>
    </Tooltip>
  );
}
```

## Bad examples, with the fix

### A dark variant

```tsx bad unknown-prop
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

export function Dark() {
  return (
    <Tooltip variant="dark" content="Export members">
      <Button variant="secondary">Export</Button>
    </Tooltip>
  );
}
```

Fix: the tooltip has one look; remove `variant`.

### An icon-only button named only by its tooltip

```tsx bad button-icon-only-label
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";

export function Unnamed() {
  return (
    <Tooltip content="Print receipt">
      <Button variant="ghost" iconOnly>
        <Icon name="printer" />
      </Button>
    </Tooltip>
  );
}
```

Fix: give the Button `aria-label="Print receipt"` too.

### A side that does not exist

```tsx bad unknown-value
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

export function Above() {
  return (
    <Tooltip side="above" content="Export members">
      <Button variant="secondary">Export</Button>
    </Tooltip>
  );
}
```

Fix: `side="top"`.

### A link inside a tooltip (review only)

A tooltip "Read the full rules" with a link inside. Fix: a Popover; tooltips are never interactive.
