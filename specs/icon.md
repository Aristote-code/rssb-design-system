# Icon: rules for agents

Draws one RSSB icon by name, in one of four styles of the same drawing: `linear` (the default, one tone of strokes), `bulk` (the drawing filled, its back shape at 0.4 of the colour), `twotone` (the line drawing, its back part at 0.4) and `bold` (solid: the drawing filled in one tone). Facts (every name, sizes, props, the Figma set each name comes from) are in [icon.spec.json](icon.spec.json), generated from the code; this file says how to use them. Copy `docs/registry/ui/icon.tsx` and the generated `docs/registry/ui/icon-data.ts` to `components/ui/` unchanged, then:

```tsx
import { Icon } from "@/components/ui/icon";

export function Example() {
  return <Icon name="search-normal" />;
}
```

## Rules

1. **One component, one name.** Every icon is `<Icon name="…" />` with a name from the `names` list in [icon.spec.json](icon.spec.json). No other icon library (lucide, react-icons, heroicons, iconsax packages), no `.svg` imports, no hand-drawn `<svg>`, no text glyphs (✕, →, ⌕) and never the docs site's own icons.
2. **Find the name, do not guess it.** Look it up in the spec (`names`, `categories`, `nameAliases`) or on the Icons docs page. Common guesses map to: check → `tick-circle`, x → `close`, settings → `setting-2`, download → `import`, upload → `export`, dropdown caret → `chevron-down`, back → `arrow-left`. If nothing fits, report the gap; never draw an icon.
3. **A status icon has a status name.** One icon per meaning (`statusNames` in the spec): `status-success` (tick in a circle: paid, approved, done), `status-warning` (triangle: needs attention, due soon), `status-error` (octagon: failed, overdue, rejected), `status-info` (i in a circle: a neutral notice). Never `danger` or `warning`: Iconsax names read backwards (`danger` is the triangle, `warning` the octagon). They are kept only as aliases, and `npm run lint:usage` flags them (`icon-alias`). `tick-circle` and `info-circle` stay for actions and help (a Submit button, a details link).
4. **Size by context: 16, 20 or 24.** `size` is a number: 20 (default) beside body text, inputs and list rows; 16 beside caption text and in dense rows; 24 for a standalone icon that is the action, empty states and feature lists. Never another number and never a width or height class.
5. **In a Button, name the icon; never size it.** `leadingIcon="add"` and `trailingIcon="arrow-right"` take a name and the button draws it at 16 (`sm`) or 20 (`md`, `lg`). An `iconOnly` button takes `<Icon name="…" />` as its child, without `size`.
6. **Pick the style by place.** Four styles of one drawing, as the RSSB member portal uses them (82% of its icons are bulk):

   | Style | Use it for | Never |
   |---|---|---|
   | `linear` (default: leave `variant` out) | Direction and affordance: chevrons and arrows, the marks inside fields and menus (Input, Select, DropdownMenu items, field actions), a Button's trailing icon, and the only icon of an icon-only control. One crisp stroke stays legible at 16 and 20. | |
   | `bulk` | An icon that names a thing: side menu items (SideNavigation draws them), the leading icon of a labelled Button (the Button draws it from `leadingIcon`; an arrow stays linear), card, figure, list-row and modal-header icons, a feature or service list, an empty state, an onboarding step; standalone in `text-icon-brand` on `bg-page`, `bg-surface`, `bg-subtle` or `bg-primary-subtle`. | The only icon of a control, or inside a field or menu (`icon-bulk-in-control`) |
   | `twotone` | The search glyph of a search trigger: the Top bar's search and the SearchField draw it. | Any other icon in a control (`icon-bulk-in-control`) |
   | `bold` (solid) | A selected or active state, where the linear icon is the resting state: the active bottom-nav tab, a filled (selected) star, a saved bookmark. And solid marks: the Avatar's fallback person, the 16 icon in a Modal or Drawer icon shell. | As the resting look of a control (`icon-bold-in-control`) |

   In a control, bold follows the state: `variant={active ? "bold" : "linear"}`, with the state also on the control (aria-current, aria-selected, aria-pressed) so the solid shape is never the only sign. `npm run lint:usage` flags a bold icon in a control that states no state. Write the four names only: two-tone maps to `twotone`, duotone to `bulk`, solid and filled to `bold`, outline to `linear`.
7. **Colour comes from the text.** The icon draws in currentColor, so beside text it already has the right colour (a `status-error` icon in an error message is `text-error`). To set it apart, put `text-icon-default` (supports text: chevrons, field icons) or `text-icon-strong` (the icon is the action) in `className`. A standalone bulk icon is `text-icon-brand`, the RSSB indigo; its faded back shape follows at 0.4. A bulk status icon keeps its status colour (`text-success`). Never `text-icon-brand` inside a control, a literal colour or a primitive.
8. **`className` is for layout and an icon colour class only.** Margin, `shrink-0`, flex alignment. Never stroke width, width, height, opacity or a transform.
9. **Decorative by default.** The component hides an icon from screen readers, because the words beside it carry the meaning. Do not add `aria-label` to an icon that repeats its text.
10. **Meaningful on its own: add `aria-label`.** A status icon with no word beside it gets `aria-label` ("Paid"). Better still, add the word: status is never colour or an icon alone, and never the faded part of a bulk icon alone.
11. **The icon is the whole control: label the control.** `Button iconOnly` with `aria-label`; a link that holds only an icon gets `aria-label` on the link.
12. **Some names have no bulk or bold drawing.** A few icons (the chevrons, `close`, `import`, `arrow-down`, `task-square`, `wallet-money`; `bulkFallbacks` in the spec) draw the linear icon when asked for bulk. In bold, the chevrons, `close`, `arrow-down` and `wallet-money` draw the linear icon and `wallet` the bulk one (`boldFallbacks` in the spec). Use them as they are; do not fake a fill.

## Good examples

### Status beside its word

The icon repeats the word, so it stays decorative and takes the text colour. Overdue is an error (the octagon), not a warning.

```tsx
import { Icon } from "@/components/ui/icon";

export function PaymentStatus({ paid }: { paid: boolean }) {
  return (
    <p className={`flex items-center gap-8 ${paid ? "text-success" : "text-error"}`}>
      <Icon name={paid ? "status-success" : "status-error"} />
      {paid ? "Paid" : "Overdue"}
    </p>
  );
}
```

### A warning that needs attention soon

The triangle is `status-warning`; the word carries the meaning.

```tsx
import { Icon } from "@/components/ui/icon";

export function DueSoon({ date }: { date: string }) {
  return (
    <p className="flex items-center gap-4 text-caption-medium text-warning">
      <Icon name="status-warning" size={16} />
      Due {date}
    </p>
  );
}
```

### Buttons with icons

Names in the slots; the button sizes them. The icon-only button is labelled.

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function DependantActions({ onAdd, onClose }: { onAdd: () => void; onClose: () => void }) {
  return (
    <div className="flex items-center gap-8">
      <Button variant="tertiary" leadingIcon="add" onClick={onAdd}>
        Add dependant
      </Button>
      <Button trailingIcon="arrow-right" type="submit" form="dependant-form">
        Continue
      </Button>
      <Button iconOnly variant="ghost" aria-label="Close dialog" onClick={onClose}>
        <Icon name="close" />
      </Button>
    </div>
  );
}
```

### Meta line in a dense row

Caption text gets a 16 icon in the supporting icon colour.

```tsx
import { Icon } from "@/components/ui/icon";

export function DueDate({ date }: { date: string }) {
  return (
    <span className="flex items-center gap-4 text-caption-regular text-secondary">
      <Icon name="calendar" size={16} className="text-icon-default" />
      Due {date}
    </span>
  );
}
```

### An icon link and an icon that stands alone

The link carries the name; the stand-alone status icon carries its own.

```tsx
import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function HeaderTools({ unread }: { unread: boolean }) {
  return (
    <div className="flex items-center gap-16 text-icon-strong">
      <Link href="/notifications" aria-label={unread ? "Notifications, new messages" : "Notifications"}>
        <Icon name="notification" size={24} />
      </Link>
      <Icon name="shield-tick" aria-label="Verified member" />
    </div>
  );
}
```

### Empty state

A standalone 24 icon above the title: bulk in the brand colour, decorative because the title says it.

```tsx
import { Icon } from "@/components/ui/icon";

export function NoStatements() {
  return (
    <div className="grid justify-items-center gap-16 rounded-lg bg-subtle p-64 text-center text-secondary">
      <Icon name="receipt-text" variant="bulk" size={24} className="text-icon-brand" />
      <p className="text-primary">No statements yet</p>
    </div>
  );
}
```

### Feature cards with bulk icons

Each card leads with a standalone bulk icon; the card's link keeps a linear arrow, because it sits in the control.

```tsx
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";

const services: { icon: IconName; title: string; href: string }[] = [
  { icon: "empty-wallet", title: "Pension", href: "/pension" },
  { icon: "health", title: "Medical scheme", href: "/medical" },
  { icon: "people", title: "Dependants", href: "/dependants" },
];

export function Services() {
  return (
    <ul className="grid gap-16 sm:grid-cols-3">
      {services.map((s) => (
        <li key={s.href} className="grid gap-12 rounded-lg bg-surface p-24">
          <Icon name={s.icon} variant="bulk" size={24} className="text-icon-brand" />
          <Link href={s.href} className="flex items-center gap-4 text-content-bold text-link">
            {s.title}
            <Icon name="arrow-right" size={16} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
```

### A tab bar: bold marks the active tab

The active tab draws its icon bold and says so with aria-current; the other tabs stay linear.

```tsx
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";

const tabs: { icon: IconName; label: string; href: string }[] = [
  { icon: "home-3", label: "Home", href: "/" },
  { icon: "receipt-text", label: "Claims", href: "/claims" },
  { icon: "profile-circle", label: "Profile", href: "/profile" },
];

export function TabBar({ current }: { current: string }) {
  return (
    <nav aria-label="Main" className="flex justify-around border-t border-default bg-surface py-8">
      {tabs.map((t) => {
        const active = t.href === current;
        return (
          <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={`grid justify-items-center gap-4 text-caption-medium ${active ? "text-primary" : "text-secondary"}`}>
            <Icon name={t.icon} variant={active ? "bold" : "linear"} size={24} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
```

### A favourite toggle

The star is linear at rest and bold once pressed; aria-pressed carries the state.

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function Favourite({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <Button iconOnly variant="ghost" aria-label="Favourite" aria-pressed={on} onClick={onToggle}>
      <Icon name="star" variant={on ? "bold" : "linear"} />
    </Button>
  );
}
```

### A menu and a toolbar stay linear

Controls never take `variant`: the menu items name their icons, the icon-only Button holds a linear child.

```tsx
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

export function ClaimMenu({ onView }: { onView: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button iconOnly variant="ghost" aria-label="More actions for claim CLM-0142">
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem leadingIcon="eye" onSelect={onView}>
          View claim
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

## Bad examples, with the fix

### Icons from another library and the docs site

```tsx bad icon-import
import { Check } from "lucide-react";
import { SearchIcon } from "@/components/icons";

export function Toolbar() {
  return (
    <div className="flex gap-8">
      <Check />
      <SearchIcon />
    </div>
  );
}
```

Fix: the RSSB Icon with the RSSB names.

```tsx
import { Icon } from "@/components/ui/icon";

export function Toolbar() {
  return (
    <div className="flex gap-8">
      <Icon name="tick-circle" />
      <Icon name="search-normal" />
    </div>
  );
}
```

### Guessed names and sizes

```tsx bad icon-unknown-name icon-size
import { Icon } from "@/components/ui/icon";

export function Settings() {
  return <Icon name="settings" size={18} />;
}
```

Fix: the name from the spec (`setting-2`) and an allowed size.

```tsx
import { Icon } from "@/components/ui/icon";

export function Settings() {
  return <Icon name="setting-2" size={20} />;
}
```

### An icon-only link with no name, and a sized icon in a Button

```tsx bad icon-label icon-size
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function RowTools() {
  return (
    <div className="flex gap-8">
      <Link href="/claims/new">
        <Icon name="add" />
      </Link>
      <Button iconOnly variant="ghost" size="sm" aria-label="Edit claim">
        <Icon name="edit" size={24} />
      </Button>
    </div>
  );
}
```

Fix: name the link; let the button size its icon.

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function RowTools() {
  return (
    <div className="flex gap-8">
      <Link href="/claims/new" aria-label="Start a claim">
        <Icon name="add" />
      </Link>
      <Button iconOnly variant="ghost" size="sm" aria-label="Edit claim">
        <Icon name="edit" />
      </Button>
    </div>
  );
}
```

### Iconsax names for a status

```tsx bad icon-alias
import { Icon } from "@/components/ui/icon";

export function ClaimStatus({ rejected }: { rejected: boolean }) {
  return (
    <p className={`flex items-center gap-8 ${rejected ? "text-error" : "text-warning"}`}>
      <Icon name={rejected ? "danger" : "warning"} />
      {rejected ? "Rejected" : "Documents missing"}
    </p>
  );
}
```

Fix: `danger` draws the triangle and `warning` the octagon, so this shows the warning shape for the error and the error shape for the warning. Use the status names.

```tsx
import { Icon } from "@/components/ui/icon";

export function ClaimStatus({ rejected }: { rejected: boolean }) {
  return (
    <p className={`flex items-center gap-8 ${rejected ? "text-error" : "text-warning"}`}>
      <Icon name={rejected ? "status-error" : "status-warning"} />
      {rejected ? "Rejected" : "Documents missing"}
    </p>
  );
}
```

### A bulk icon inside a control

```tsx bad icon-bulk-in-control
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function EditClaim({ onEdit }: { onEdit: () => void }) {
  return (
    <Button iconOnly variant="ghost" aria-label="Edit claim" onClick={onEdit}>
      <Icon name="edit" variant="bulk" className="text-icon-brand" />
    </Button>
  );
}
```

Fix: a control's icon is linear and takes the control's colour; at 16 and 20 a filled, faded shape turns into a blot. Bulk is for icons that stand alone.

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function EditClaim({ onEdit }: { onEdit: () => void }) {
  return (
    <Button iconOnly variant="ghost" aria-label="Edit claim" onClick={onEdit}>
      <Icon name="edit" />
    </Button>
  );
}
```

### A bold icon as a control's resting look

```tsx bad icon-bold-in-control
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function SaveClaim({ onSave }: { onSave: () => void }) {
  return (
    <Button iconOnly variant="ghost" aria-label="Save claim" onClick={onSave}>
      <Icon name="save-2" variant="bold" />
    </Button>
  );
}
```

Fix: bold in a control means "selected" or "active", so a resting control that draws it says something false. Keep it linear, or tie bold to the state and state it on the control.

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function SaveClaim({ saved, onSave }: { saved: boolean; onSave: () => void }) {
  return (
    <Button iconOnly variant="ghost" aria-label="Save claim" aria-pressed={saved} onClick={onSave}>
      <Icon name="save-2" variant={saved ? "bold" : "linear"} />
    </Button>
  );
}
```

### A hand-drawn icon

```tsx bad raw-svg colour-literal
export function Paid() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#15a65e">
      <path d="M5 12l4 4 10-10" />
    </svg>
  );
}
```

Fix: an RSSB icon, coloured by its text, with the word beside it.

```tsx
import { Icon } from "@/components/ui/icon";

export function Paid() {
  return (
    <span className="flex items-center gap-4 text-success">
      <Icon name="status-success" />
      Paid
    </span>
  );
}
```
