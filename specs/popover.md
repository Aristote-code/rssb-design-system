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
8. **Translations.** Titles and text wrap; `text={{ close }}` translates the close button's name.
9. **Point it at its trigger** with `arrow`: a small triangle in the panel's fill, edge and shadow that follows the side and the alignment and flips with the panel. Tooltip and HoverCard take the same `arrow`. A link inside is `text-link`, never a light grey.
10. **The detail form** (`wash`, with `PopoverHeader`, `PopoverBody`, `PopoverFooter`): the detail of one month or one point (the contribution, the employer, the period, the status). The modal wash behind the header inside a 2 pixel rim (`border-rim`), the facts as `PopoverDetailRow` (a small bulk icon in a `bg-subtle` disc), the status as `PopoverStatusRow` with its Badge, and at most one full-width primary Button in the footer, which takes the glow (`shadow-action`). 400 wide at most. It opens from a MonthStatus month and a Chart's pinned point (their details prop); never as a form.
11. **One job, one main action, one recipe.** A pop-over does one thing and holds at most one main action. Its layout is one of the [Recipes](#recipes) below, chosen, not invented; a layout that fits none of them is an `RSSB-GAP`.
    Do: the "Short confirm" recipe for "Share 3 documents with your employer?". Don't: a pop-over with a filter, a summary and two main Buttons.
12. **Anything a person can press lives in a Popover,** never in a Tooltip: a Popover opens on a press, moves focus in, and Escape returns it to the trigger.
    Do: `<PopoverContent title="Payment reference">` with a copy control. Don't: a Tooltip whose text holds a link or a Button (see "A link inside a tooltip" in [tooltip.md](tooltip.md)).
13. **The glide, for a row of like things only.** `PopoverGroup` gives a row of triggers (buttons with `data-popover-key`) one detail pop-over that glides to the next with the left and right arrow keys (`glideKey` on `PopoverContent`): MonthStatus uses it. Never for a pop-over that holds a form, a choice the person has changed, or things that are not alike.

## Recipes

Every pop-over is one of these seven layouts, built only from the parts that exist. Choose one; change only the content. A layout that fits none of them is an `RSSB-GAP` to report, not a new layout of your own.

### 1. Label and value

A few facts and a way on. A single value with nothing to press is a [Tooltip](tooltip.md), not a pop-over: a pop-over earns its place only when it holds more than a tooltip can (a second fact, a link, a control).

```tsx
import { Button } from "@/components/ui/button";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { Link } from "@/components/ui/link";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function NextPayment() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="calendar">
          Next payment
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Next payment" align="start" arrow>
        <div className="flex flex-col items-start gap-12">
          <DescriptionList layout="horizontal">
            <DescriptionItem label="Date" date="2026-12-05" />
            <DescriptionItem label="Amount" amount={48000} />
          </DescriptionList>
          <Link href="#payment-schedule" size="sm">
            See the payment schedule
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
```

### 2. Text and copy

Two lines that explain, then the one value with its copy control (`DescriptionItem copyable`).

```tsx
import { Button } from "@/components/ui/button";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function PaymentReference() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="receipt-text">
          Pay by mobile money
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Payment reference" align="start">
        <div className="flex flex-col gap-12">
          <p className="m-0 text-secondary">Write this reference when you pay, so the payment reaches your account. It stays the same every month.</p>
          <DescriptionList>
            <DescriptionItem label="Reference" copyable>
              PY2611B207
            </DescriptionItem>
          </DescriptionList>
        </div>
      </PopoverContent>
    </Popover>
  );
}
```

### 3. Short confirm

One question as the `title`, two Buttons on one line, the safe choice first as Modal orders them, no close button. A step that cannot be undone is a Modal.

```tsx
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function ShareDocuments({ onShare }: { onShare?: () => void }) {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="document">
          Share with employer
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Share 3 documents with your employer?"
        showClose={false}
        align="start"
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Not now
              </Button>
            </PopoverClose>
            <PopoverClose>
              <Button size="sm" onClick={onShare}>
                Share
              </Button>
            </PopoverClose>
          </>
        }
      />
    </Popover>
  );
}
```

### 4. Checklist and actions

A title, one line, three Checkbox rows at `sm`, two Buttons.

```tsx
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function BeforeYouSend() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="task-square">
          Check declaration
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Before you send"
        description="Tick each one you have checked."
        align="start"
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Cancel
              </Button>
            </PopoverClose>
            <Button size="sm">Send declaration</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Checkbox size="sm" label="Every employee is listed" />
          <Checkbox size="sm" label="Salaries are for November 2026" />
          <Checkbox size="sm" label="Leavers have an end date" />
        </div>
      </PopoverContent>
    </Popover>
  );
}
```

### 5. Settings

A title and two or three Switch rows that apply at once (no footer), pointed at the control that opened it with `arrow`.

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Link } from "@/components/ui/link";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

export function DeclarationReminders() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="ghost" iconOnly aria-label="Declaration reminders">
          <Icon name="notification" />
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Declaration reminders" side="bottom" align="end" arrow>
        <div className="flex flex-col items-start gap-8">
          <Switch label="Remind me before the deadline" defaultChecked />
          <Link href="#reminder-time" size="sm">
            Change time
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
```

### 6. Figure and action

The detail form (`wash`): the facts, the status and one full-width main action. What MonthStatus and a Chart's pinned point open.

```tsx
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverBody, PopoverContent, PopoverDetailRow, PopoverFooter, PopoverHeader, PopoverStatusRow, PopoverTrigger } from "@/components/ui/popover";

export function ContributionDetails() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline">November 2026</Button>
      </PopoverTrigger>
      <PopoverContent wash side="bottom" align="start">
        <PopoverHeader title="Contribution details" description="November 2026, from your employer" />
        <PopoverBody>
          <PopoverDetailRow icon="buildings" strong>
            Umucyo Builders Ltd
          </PopoverDetailRow>
          <PopoverDetailRow icon="calendar">Working period: 8 Aug 2020 to today</PopoverDetailRow>
          <PopoverStatusRow label="Status">
            <Badge tone="warning">No contribution paid</Badge>
          </PopoverStatusRow>
        </PopoverBody>
        <PopoverFooter>
          <Button leadingIcon="message-question">Report issue</Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
```

### 7. Progress

A ProgressBar with one line, and Cancel. When the count is unknown a Spinner with its label takes the bar's place.

```tsx
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ProgressBar } from "@/components/ui/progress-bar";

export function SendingStatements() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="directbox-send">
          Sending statements
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Sending statements"
        align="start"
        footer={
          <PopoverClose>
            <Button variant="outline" size="sm">
              Cancel
            </Button>
          </PopoverClose>
        }
      >
        <ProgressBar label="Sending 64 statements" value={40} valueText="26 of 64" hint="About a minute left" />
      </PopoverContent>
    </Popover>
  );
}
```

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
      <PopoverContent title="Personnes à charge" text={{ close: "Fermer" }}>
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

### A layout of its own (review only)

A pop-over with a filter, a summary of the results and two main Buttons ("Apply" and "Export"). Fix: one job per pop-over: the filter is the Filter example with one Apply; the export is a Button on the page. If no recipe fits, leave an `RSSB-GAP` marker and report it.

### The close button's name in its own prop

```tsx bad unknown-prop
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

export function Dependants() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Personnes à charge</Button>
      </PopoverTrigger>
      <PopoverContent lang="fr" title="Personnes à charge" closeLabel="Fermer">
        …
      </PopoverContent>
    </Popover>
  );
}
```

Fix: `<PopoverContent lang="fr" title="Personnes à charge" text={{ close: "Fermer" }}>`. The old prop still works for one release, on PopoverContent and PopoverHeader, and `npm run lint:usage` names the text key.
