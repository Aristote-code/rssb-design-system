# Popover: rules for agents

A small panel anchored to the button that opens it, holding interactive content such as a short filter or a quick edit. A non-modal dialog: Escape, a press outside or moving focus out closes it. Facts (props, values, tokens) are in [popover.spec.json](popover.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/popover.tsx` to `components/ui/popover.tsx` unchanged (it needs `@radix-ui/react-popover`, `docs/lib/cn.ts`, the RSSB Button and Icon, `tokens.css` and the RSSB preset), then:

```tsx
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function Example() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="link" size="sm">
          Who counts as a dependant?
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Dependants">
        <p>Your spouse and your children under 21, or under 25 while in school.</p>
      </PopoverContent>
    </Popover>
  );
}
```

## Rules

1. **Short and self-contained:** a filter, a quick edit of one or two fields, details with a link, a few settings. A longer task, or one that must be finished before going on, is a Dialog or a page.
2. **Every popover has a `title`** that names it (sentence case); add a one-sentence `description` when the title is not enough.
3. **The trigger is one RSSB Button** whose label says what opens ("Filter", "Change payment day"); an icon-only trigger needs `aria-label`.
4. **Footer:** Buttons at `size="sm"`, the safe choice first inside `PopoverClose`, the main action last. Settings that apply at once need no footer.
5. **Close button** stays on (`showClose`) unless the footer already has the way out.
6. **Not a tooltip, not a menu.** A label on hover is a Tooltip; a list of actions is a Dropdown menu. No popover inside a popover.
7. **Never restyle.** The panel has one look and a 320 width; `side` and `align` only set the position.
8. **Translations.** Titles and text wrap; `closeLabel` translates the close button's name.

## Good examples

### Filter

```tsx
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectItem } from "@/components/ui/select";

export function FilterClaims() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="filter">
          Filter
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Filter claims"
        footer={
          <PopoverClose>
            <Button size="sm">Apply</Button>
          </PopoverClose>
        }
      >
        <Select label="Status" hideNecessity defaultValue="all" size="sm">
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="review">In review</SelectItem>
        </Select>
      </PopoverContent>
    </Popover>
  );
}
```

### Quick edit

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function ChangePaymentDay() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="tertiary" size="sm">
          Change payment day
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Monthly payment day"
        description="We take the contribution on this day each month."
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Cancel
              </Button>
            </PopoverClose>
            <Button size="sm">Save day</Button>
          </>
        }
      >
        <Input label="Day of the month" hint="From 1 to 28" required defaultValue="15" size="sm" />
      </PopoverContent>
    </Popover>
  );
}
```

### Settings that apply at once

```tsx
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

export function MessageSettings() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="notification">
          Messages
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Send me messages about" align="end">
        <div className="grid gap-12">
          <Switch label="Payments received" defaultChecked />
          <Switch label="Claim updates" />
        </div>
      </PopoverContent>
    </Popover>
  );
}
```

### Icon-only trigger

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function PenaltyInfo() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="ghost" size="sm" iconOnly aria-label="How the penalty is calculated">
          <Icon name="info-circle" />
        </Button>
      </PopoverTrigger>
      <PopoverContent title="How the penalty is calculated">
        <p>1.5% of the overdue amount for each month it is late.</p>
      </PopoverContent>
    </Popover>
  );
}
```

### Confirm a small removal

```tsx
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function ConfirmRemove({ onRemove }: { onRemove: () => void }) {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="ghost" size="sm">
          Remove Uwase Aline
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Remove Uwase Aline?"
        description="She will no longer be covered from next month."
        showClose={false}
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Keep
              </Button>
            </PopoverClose>
            <Button variant="destructive" size="sm" onClick={onRemove}>
              Remove
            </Button>
          </>
        }
      />
    </Popover>
  );
}
```

### French

```tsx
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function PersonnesACharge() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" lang="fr">
          Personnes à charge
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Personnes à charge" closeLabel="Fermer">
        <p lang="fr">Votre conjoint et vos enfants de moins de 21 ans.</p>
      </PopoverContent>
    </Popover>
  );
}
```

## Bad examples, with the fix

### A modal popover

```tsx bad unknown-prop
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function Blocking() {
  return (
    <Popover modal>
      <PopoverTrigger>
        <Button>Register dependant</Button>
      </PopoverTrigger>
      <PopoverContent title="Register a dependant" />
    </Popover>
  );
}
```

Fix: a task that must be finished before going on is a Dialog or a page.

### Restyled panel

```tsx bad colour-literal
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function Restyled() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline">Details</Button>
      </PopoverTrigger>
      <PopoverContent title="Details">
        <p className="text-[#3725c7]">Employer number 10023418</p>
      </PopoverContent>
    </Popover>
  );
}
```

Fix: use `text-secondary` or leave the text colour to the panel.

### A side that does not exist

```tsx bad unknown-value
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function Below() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline">Details</Button>
      </PopoverTrigger>
      <PopoverContent side="below" title="Details" />
    </Popover>
  );
}
```

Fix: `side="bottom"`.

### A list of actions in a popover (review only)

A popover holding "View", "Download" and "Delete" buttons. Fix: a Dropdown menu.
