# Scroll area: rules for agents

A box of fixed height (or width) whose content scrolls inside it, with a thin scrollbar in the system colours and a soft fade where more is hidden: a list in a card, terms above an agreement, a wide table on a phone. Facts (props, values, tokens) are in [scroll-area.spec.json](scroll-area.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/scroll-area.tsx` to `components/ui/scroll-area.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css`, the RSSB preset and autoprefixer for the Safari mask), then:

```tsx
import { ScrollArea } from "@/components/ui/scroll-area";

export function ClaimNotes({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea aria-label="Claim notes" className="max-h-menu-max-height">
      {children}
    </ScrollArea>
  );
}
```

## Rules

1. **Only where a part of the screen has a fixed size** and its content is longer: a list in a dashboard card, terms above a checkbox, a results list beside a map, a wide grid on a phone. The page scrolls by itself; never wrap a page in one.
2. **Never inside `ModalBody` or `DrawerBody`**, which scroll on their own, and never a scroll area inside another on the same axis.
3. **Always an `aria-label`** that names the content ("Employees", "Terms of the pension scheme"): while it overflows the box is a Tab stop and a region.
4. **Set the size with `className`:** `max-h-menu-max-height` (352), `max-h-dialog-max-height` (640), or `h-full` / `flex-1` in a flex column. Pad the content inside, not the scroll area.
5. **`orientation`:** `vertical` (default), `horizontal` for a row wider than the screen, `both` for a large grid.
6. **`fade={false}`** where content must read to the edge, and when a sticky ActionFooter sits inside it.
7. **Long lists are paged** (Pagination, Load more), not put in a taller box.

## Good examples

### Employees on a dashboard card

```tsx
import { ScrollArea } from "@/components/ui/scroll-area";

export function Employees({ names }: { names: string[] }) {
  return (
    <ScrollArea aria-label="Employees" className="max-h-menu-max-height">
      <ul className="m-0 flex list-none flex-col gap-12 p-0">
        {names.map((n) => (
          <li key={n} className="text-caption-regular text-primary">
            {n}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

### Terms above the agreement

```tsx
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

export function Terms() {
  return (
    <div className="flex flex-col gap-16">
      <div className="rounded-lg border border-default bg-subtle">
        <ScrollArea aria-label="Terms of the pension scheme" className="max-h-menu-max-height">
          <div className="flex flex-col gap-12 p-16 text-caption-regular text-secondary">
            <p className="m-0">1. You can save any amount, at any time, by mobile money, bank or at an agent.</p>
            <p className="m-0">2. From 55, your savings are paid to you as a monthly pension.</p>
          </div>
        </ScrollArea>
      </div>
      <Checkbox label="I have read the terms and agree to them" name="terms" required />
    </div>
  );
}
```

### A row of months on a phone

```tsx
import { ScrollArea } from "@/components/ui/scroll-area";

export function Months({ months }: { months: string[] }) {
  return (
    <ScrollArea orientation="horizontal" aria-label="Contributions by month">
      <ul className="m-0 flex w-max list-none gap-12 p-0 pb-8">
        {months.map((m) => (
          <li key={m} className="text-caption-bold text-primary">
            {m}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

### A year of contributions both ways

```tsx
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

export function YearGrid() {
  return (
    <ScrollArea orientation="both" aria-label="Contributions in 2026" className="max-h-menu-max-height">
      <Table aria-label="Pension contributions in 2026">
        <TableBody>
          <TableRow>
            <TableCell>Uwase Mutoni</TableCell>
            <TableCell align="end">27,000</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </ScrollArea>
  );
}
```

### Without the fade, with a sticky footer

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

export function LongForm({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea aria-label="Register a member" fade={false} className="max-h-dialog-max-height">
      {children}
      <ActionFooter position="sticky">
        <Button variant="outline">Cancel</Button>
        <Button type="submit">Register member</Button>
      </ActionFooter>
    </ScrollArea>
  );
}
```

### Filling a flex column

```tsx
import { ScrollArea } from "@/components/ui/scroll-area";

export function SidePanel({ children }: { children: React.ReactNode }) {
  return (
    <aside className="flex h-full flex-col gap-16">
      <h2 className="m-0 text-content-bold text-primary">Case notes</h2>
      <ScrollArea aria-label="Case notes" className="flex-1">
        {children}
      </ScrollArea>
    </aside>
  );
}
```

## Bad examples, with the fix

### A height off the scale

```tsx bad arbitrary-length
import { ScrollArea } from "@/components/ui/scroll-area";

export function Notes({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea aria-label="Notes" className="max-h-[300px]">
      {children}
    </ScrollArea>
  );
}
```

Fix: a height from a token, `max-h-menu-max-height` (352) or `max-h-dialog-max-height` (640), or `flex-1` in a flex column.

### A direction prop

```tsx bad unknown-prop
import { ScrollArea } from "@/components/ui/scroll-area";

export function Row({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea direction="horizontal" aria-label="Months">
      {children}
    </ScrollArea>
  );
}
```

Fix: `orientation="horizontal"`.

### An orientation that does not exist

```tsx bad unknown-value
import { ScrollArea } from "@/components/ui/scroll-area";

export function Row({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea orientation="x" aria-label="Months">
      {children}
    </ScrollArea>
  );
}
```

Fix: `vertical`, `horizontal` or `both`.

### No name (review only)

```tsx bad
import { ScrollArea } from "@/components/ui/scroll-area";

export function Notes({ children }: { children: React.ReactNode }) {
  return <ScrollArea className="max-h-menu-max-height">{children}</ScrollArea>;
}
```

Fix: `aria-label="Claim notes"`: the box is a Tab stop and a region while it overflows, and needs a name.
