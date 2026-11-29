# List row card: rules for agents

One bordered row of a short list a person owns or manages: a bank account, a dependant, a beneficiary, an employer branch. It names the thing, gives its key facts and, at the end, a figure and one action; one row may be the selected one. Facts (props, values, tokens) are in [list-row-card.spec.json](list-row-card.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/list-row-card.tsx` to `components/ui/list-row-card.tsx` unchanged, with `icon.tsx` and `icon-data.ts` beside it, then:

```tsx
import { Button } from "@/components/ui/button";
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function BankAccounts() {
  return (
    <ListRowCardGroup aria-label="Bank accounts">
      <ListRowCard
        icon="bank"
        title="Bank of Kigali"
        description="Account ending 4821"
        action={
          <Button variant="tertiary" size="sm" aria-label="Edit Bank of Kigali">
            Edit
          </Button>
        }
      />
    </ListRowCardGroup>
  );
}
```

## Rules

1. **A short list of things a person manages.** Up to about ten rows. More, or items people compare by column, is a Table; a file attached to a record is a DocumentItem; the details of one record are a DescriptionList.
2. **Always in a ListRowCardGroup,** named by its section heading (`aria-labelledby`) or `aria-label`. The group is a `<ul>` with one `<li>` per row, 12 apart.
3. **Title and facts.** The title is the thing's name as stored ("Bank of Kigali", "Ishimwe Kevin"); the description its key facts on one line, joined by a middle dot ("Son · Born 12 March 2015"). Never truncate either.
4. **Leading:** `icon` (an RSSB icon for the kind of thing, drawn bulk) on every row or none; `avatar` (an Avatar md, decorative) for people and organisations. Not both.
5. **One badge** after the title for a state of the row ("Default", "Pending verification"); a case status takes its variant from the Badge's badgeStatusVariants map, with the dot (showDot on the Badge): the dot in lists and tables, the icon (showIcon) only on the record's own page.
6. **One action** at the end: a tertiary sm Button ("Edit", "Change") or a ghost sm icon Button with `more` that opens a Dropdown menu. Name it with the row: `aria-label="Edit Bank of Kigali"`.
7. **A link row** (`href`) is one link named by its title, covering the row. Never put a second link in it; an action Button is fine and stays its own tab stop.
8. **Selected** is the one current row (the account payments go to, the case open beside the list), shown by the tint, the edge and a tick, never by colour alone. To let people choose an option in a form, use CardSelectable with a Radio.
9. **Never restyle.** `className` is for layout only. Words come from the translation files; `text.selected` is the hidden word for a selected row.

## Good examples

### Dependants with an Edit action

```tsx
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function Dependants() {
  return (
    <ListRowCardGroup aria-labelledby="dependants-title">
      <ListRowCard
        avatar={<Avatar name="Ishimwe Kevin" decorative />}
        title="Ishimwe Kevin"
        description="Son · Born 12 March 2015"
        action={
          <Button variant="tertiary" size="sm" aria-label="Edit Ishimwe Kevin">
            Edit
          </Button>
        }
      />
    </ListRowCardGroup>
  );
}
```

### Beneficiaries with their share

```tsx
import { Avatar } from "@/components/ui/avatar";
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function Beneficiaries() {
  return (
    <ListRowCardGroup aria-label="Ejo Heza beneficiaries">
      <ListRowCard avatar={<Avatar name="Uwamahoro Marie" decorative />} title="Uwamahoro Marie" description="Spouse" valueLabel="Share" value="50%" />
      <ListRowCard avatar={<Avatar name="Ishimwe Kevin" decorative />} title="Ishimwe Kevin" description="Son" valueLabel="Share" value="50%" />
    </ListRowCardGroup>
  );
}
```

### The default account, with a badge

```tsx
import { Badge } from "@/components/ui/badge";
import { ListRowCard } from "@/components/ui/list-row-card";

export function DefaultAccount() {
  return <ListRowCard icon="bank" title="Bank of Kigali" description="Account ending 4821" badge={<Badge variant="success">Default</Badge>} />;
}
```

### Several actions in a menu

```tsx
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { ListRowCard } from "@/components/ui/list-row-card";

export function DependantRow() {
  return (
    <ListRowCard
      title="Iradukunda Ange"
      description="Daughter · Born 4 July 2018"
      action={
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="sm" iconOnly aria-label="More actions for Iradukunda Ange">
              <Icon name="more" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem leadingIcon="edit">Edit details</DropdownMenuItem>
            <DropdownMenuItem leadingIcon="trash">Remove dependant</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  );
}
```

### Case list beside the open case

```tsx
import { Badge } from "@/components/ui/badge";
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function Cases() {
  return (
    <ListRowCardGroup aria-label="Cases assigned to you">
      <ListRowCard href="/cases/OH260600011" selected icon="document-text" title="Niyonzima Jean Bosco" description="OH260600011 · Occupational hazard" badge={<Badge variant="primary" showDot>In review</Badge>} />
      <ListRowCard href="/cases/OH260600009" icon="document-text" title="Uwimana Aline" description="OH260600009 · Occupational hazard" badge={<Badge variant="warning" showDot>Changes requested</Badge>} />
    </ListRowCardGroup>
  );
}
```

### Branches that open their page

```tsx
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function Branches() {
  return (
    <ListRowCardGroup aria-label="Employer branches">
      <ListRowCard href="/branches/kigali" icon="building" title="Kigali head office" description="214 employees · Nyarugenge" />
      <ListRowCard href="/branches/musanze" icon="building" title="Musanze branch" description="38 employees · Musanze" />
    </ListRowCardGroup>
  );
}
```

## Bad examples, with the fix

### A name the component does not have

```tsx bad unknown-prop
import { ListRowCard } from "@/components/ui/list-row-card";

export function Account() {
  return <ListRowCard label="Bank of Kigali" subtitle="Account ending 4821" />;
}
```

Fix: `title="Bank of Kigali" description="Account ending 4821"`.

### Restyled with a literal colour

```tsx bad colour-literal
import { ListRowCard } from "@/components/ui/list-row-card";

export function Account() {
  return <ListRowCard className="bg-[#eef2ff]" title="Bank of Kigali" />;
}
```

Fix: `selected` draws the tint, the edge and the tick for the one current row, in both themes.

### Used to choose an option in a form (review only)

```tsx bad
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function ChoosePayout({ chosen, onChoose }: { chosen: string; onChoose: (id: string) => void }) {
  return (
    <ListRowCardGroup aria-label="Pay my pension into">
      <ListRowCard title="Bank of Kigali" selected={chosen === "bk"} onClick={() => onChoose("bk")} />
    </ListRowCardGroup>
  );
}
```

Fix: a choice in a form is a RadioGroup of CardSelectable options; the Radio gives the keyboard, the form value and the error.
