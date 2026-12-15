# Dropdown menu: rules for agents

A short list of actions that opens from an RSSB Button: the actions of a card or a record, the account menu under a person's name, a More actions button. Facts (props, values, tokens) of the item are in [dropdown-menu.spec.json](dropdown-menu.spec.json), generated from the code; this file says how to choose and lists every part. Copy `docs/registry/ui/dropdown-menu.tsx` to `components/ui/dropdown-menu.tsx` unchanged (it needs `@radix-ui/react-dropdown-menu`, `@radix-ui/react-slot`, the Button and the Icon), then:

```tsx
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ClaimActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" trailingIcon="chevron-down">Claim actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem leadingIcon="eye">View claim</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="document-download" trailingText="PDF">Download receipt</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" leadingIcon="trash">Delete claim</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

## Parts

| Part | What it is | Props |
|---|---|---|
| DropdownMenu | The root; holds the open state | open, defaultOpen, onOpenChange, modal (default true) |
| DropdownMenuTrigger | Wraps one RSSB Button; adds aria-haspopup, aria-expanded, aria-controls; adds no element | children: one Button |
| DropdownMenuContextTrigger | Opens the same menu at the pointer on a right-click of an area (or Shift+F10 / the menu key inside it); a shortcut beside the more Button | children: one element, or targetRef; label; disabled |
| DropdownMenuContent | The menu panel, in a portal at `z-popover`; past 7 items it pins a search field at its top | align: "start" (default) or "end"; side: "bottom" (default) or "top"; search (on by itself past 7 items; true or false forces it); text: { search, noMatches, results } |
| DropdownMenuItem | One action (menuitem) | `variant`, `leadingIcon`, `avatar`, `description`, `trailingText`, `disabled`, `onSelect`, `textValue`, `asChild` (spec) |
| DropdownMenuCheckboxItem | A view setting turned on and off at once (menuitemcheckbox) | checked, onCheckedChange, description, disabled, onSelect |
| DropdownMenuRadioGroup | One choice of several, applied at once (the language) | value, onValueChange |
| DropdownMenuRadioItem | One option of a radio group (menuitemradio) | value, description, disabled, lang |
| DropdownMenuGroup | Related items (group) | children |
| DropdownMenuLabel | A heading for the items under it; names its group | children |
| DropdownMenuSeparator | A rule between groups; always before a destructive item | none |

There is no separate ContextMenu component: a context menu is this menu opened from DropdownMenuContextTrigger, with the same items. There is no DropdownMenuShortcut (use `trailingText`), no sub-menu part and no `size`: items are 40 tall with a mouse and 48 on touch screens.

## Rules

1. **Actions only.** A menu runs an action the moment it is chosen. Picking a value a form submits is a Select; the main sections of a product are the SideNav. An item that goes to another page (View claim, Profile and settings) renders a link with `asChild`.
2. **The trigger is an RSSB Button** inside DropdownMenuTrigger: any variant and size (`sm` in toolbars). An icon-only trigger uses `<Icon name="more" />` and an `aria-label` that names the object: "More actions for claim CLM-0142", never "More".
3. **Red only for deleting.** `variant="destructive"` only for an action that deletes or removes data. One per menu, last, after a DropdownMenuSeparator, naming the thing ("Delete claim", "Remove Keza"), and its `onSelect` opens a confirmation (alertdialog) that repeats the words. Sign out, Cancel, Close, Archive and Hide lose nothing: they are default items. Sign out goes last in the account menu, after a separator.
4. **Icons on every item or none.** Mixed icons push labels out of line. Use `leadingIcon` with an RSSB icon name; the item draws it at 16, linear, 8 before the label. Checkbox and radio items keep a 16 tick slot before the label, so in a menu that has them, give the other items icons too.
5. **`onSelect`, not onClick.** It runs on click, Enter and Space; the menu then closes and focus returns to the trigger. Call event.preventDefault() in it only to keep the menu open.
6. **Labels:** a verb and the thing, sentence case, no full stop, from the translation files. They wrap; never truncate or fix the width. A `description` explains a choice that is not obvious; `trailingText` is a few characters at the end (PDF, a shortcut with `aria-keyshortcuts`).
7. **Placement:** `align="end"` for a trigger at the right edge (cards, a record's header, the account menu); the default start under a left-aligned button. The menu flips above the trigger and scrolls past eight items by itself: never position it by hand.
8. **Short menus; search in long ones.** About eight items; group related ones under a DropdownMenuLabel. No sub-menus. A menu taller than `menu-max-height` (352) scrolls, so keep the account menu within it: Sign out must stay in view without scrolling.
9. **Past 7 items the menu searches.** A menu with more than 7 items (`MENU_SEARCH_THRESHOLD`) pins an sm search field at its top and stays `menu-max-height` tall, the items scrolling under the field; `search` forces it on or off. Give it its words in `text`: `search` is "Search" and the thing ("Search people", "Search months"), from the translation files; the default "Search this menu" says nothing. Typing narrows the items by label, description and trailing text; a group with nothing left hides with its heading, and "No matches" shows when nothing does. Never put a SearchField (or any field) among the items by hand.
10. **Language menus** write each language in its own language with `lang` on the item: Kinyarwanda (rw), English (en), Français (fr).
11. **Context menus repeat a visible menu.** `DropdownMenuContextTrigger` goes in the same `DropdownMenu` as the area's more Button, so a right-click opens the same items at the pointer. Never a right-click-only menu: touch screens and keyboards without a menu key cannot reach it. A Table row has no menu: its link opens the record, and ticked rows act through the [Selection bar](selection-bar.md). A right-click on a link, a field or selected text keeps the browser's menu.
12. **Never restyle.** `className` on an item is for layout only; colours, height, padding, radius and type come from the component.
13. **Choosing a person: an avatar in place of the icon.** `avatar` (`{ name, src }`) puts a 24 Avatar at the start of the item, centred on the name and its second line: the person's role or email in `description`. Use it where the menu picks a person (assign a case to an officer, switch account); the label is the person's full name, so the avatar is decorative. Give every item in the menu an avatar or none, never with `leadingIcon`. A long list of people is the same menu with its search (rule 9), in groups ("People", "Teams"); a person a form submits as its value is a Combobox. Select and Combobox options have their own rows and take no avatar.

## Good examples

### More actions on a record

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

export function ClaimMoreActions({ onDownload, onDelete }: { onDownload: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" size="sm" iconOnly aria-label="More actions for claim CLM-0142">
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem leadingIcon="eye" asChild>
          <Link href="/claims/CLM-0142">View claim</Link>
        </DropdownMenuItem>
        <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={onDownload}>
          Download receipt
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={onDelete}>
          Delete claim
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Account menu with the language

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AccountMenu({ language, onLanguage, onSignOut }: { language: string; onLanguage: (v: string) => void; onSignOut: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" trailingIcon="chevron-down">Uwase Mutoni</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem leadingIcon="profile-circle" asChild>
          <Link href="/profile">Profile and settings</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={language} onValueChange={onLanguage}>
          <DropdownMenuLabel>Language</DropdownMenuLabel>
          <DropdownMenuRadioItem value="rw" lang="rw">Kinyarwanda</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="en" lang="en">English</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="fr" lang="fr">Français</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout" onSelect={onSignOut}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### More actions on a card, no icons

```tsx
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

export function DependantActions({ onEdit, onRemove }: { onEdit: () => void; onRemove: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" iconOnly aria-label="More actions for Keza Uwase">
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onEdit}>Edit dependant</DropdownMenuItem>
        <DropdownMenuItem>View cover</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onRemove}>Remove Keza</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Right-click on a document card, beside its more Button

```tsx
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuContextTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

export function MedicalReport({ onDownload, onDelete }: { onDownload: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuContextTrigger label="More actions for Medical report">
        <div className="flex items-center gap-12 rounded-lg border border-default bg-surface p-16 hover:bg-subtle data-[context-menu-open]:bg-subtle">
          <p className="flex-1 text-content-bold text-primary">Medical report</p>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="sm" iconOnly aria-label="More actions for Medical report">
              <Icon name="more" />
            </Button>
          </DropdownMenuTrigger>
        </div>
      </DropdownMenuContextTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem leadingIcon="document-download" onSelect={onDownload}>Download</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={onDelete}>Delete document</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Choices that need explaining

```tsx
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function AddMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="secondary" leadingIcon="add">Add</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem leadingIcon="user-add" description="A child, spouse or parent you support">Add dependant</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="building" description="If you changed jobs, so your contributions are counted">Add employer</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="card-add" description="For refunds and benefits">Add bank account</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### View settings in a toolbar

```tsx
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ShowMenu({ paid, overdue, onPaid, onOverdue }: { paid: boolean; overdue: boolean; onPaid: (v: boolean) => void; onOverdue: (v: boolean) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" size="sm" leadingIcon="filter">Show</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Contributions</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={paid} onCheckedChange={onPaid}>Paid</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={overdue} onCheckedChange={onOverdue}>Overdue</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Table column visibility: keep the menu open

```tsx
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Columns = { employer: boolean; amount: boolean };

export function ColumnsMenu({ visible, onChange }: { visible: Columns; onChange: (next: Columns) => void }) {
  // Several columns are usually changed in one go: preventDefault keeps the menu open after each.
  const keepOpen = (event: Event) => event.preventDefault();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" size="sm" leadingIcon="setting-4">Columns</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Show columns</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked disabled>Month</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={visible.employer} onCheckedChange={(employer) => onChange({ ...visible, employer })} onSelect={keepOpen}>
            Employer
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={visible.amount} onCheckedChange={(amount) => onChange({ ...visible, amount })} onSelect={keepOpen}>
            Contribution
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

The column that names each row (Month) is a checked, disabled item: it shows that it is on and cannot be hidden.

### Actions that follow the record's state

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

type Employee = { id: string; name: string; suspended: boolean };

export function EmployeeActions({ employee, onSuspend, onResume, onRemove }: { employee: Employee; onSuspend: () => void; onResume: () => void; onRemove: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for ${employee.name}`}>
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem leadingIcon="eye" asChild>
          <Link href={`/employees/${employee.id}`}>View employee</Link>
        </DropdownMenuItem>
        {employee.suspended ? (
          <DropdownMenuItem leadingIcon="refresh" onSelect={onResume}>Resume contributions</DropdownMenuItem>
        ) : (
          <DropdownMenuItem leadingIcon="minus-circle" onSelect={onSuspend}>Suspend contributions</DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={onRemove}>Remove from roster</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Show the one action that fits the employee (Suspend or Resume), never both and never a disabled one. The trigger's `aria-label` names the person.

### An action that is unavailable for now, with the reason

```tsx
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function InReviewClaimActions({ onView }: { onView: () => void }) {
  return (
    <div className="flex flex-col items-start gap-8">
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">Claim actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="eye" onSelect={onView}>View claim</DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-download" disabled>Download receipt</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-caption-regular text-secondary">The receipt is ready once the claim is paid.</p>
    </div>
  );
}
```

A disabled item cannot explain itself: say why next to the trigger. Disable an item only when it will become possible (the receipt once the claim is paid); leave out an action this person can never take.

### More in the Selection bar

The [Selection bar](selection-bar.md) draws its own More menu above the bar: the actions that do not fit, then labelled groups. Pass the groups; never build the bar or its menu by hand.

```tsx
import { SelectionBar } from "@/components/ui/selection-bar";

export function SelectedClaimsBar({ count, onClear, onDownload, onPrint, onStatus }: { count: number; onClear: () => void; onDownload: () => void; onPrint: () => void; onStatus: () => void }) {
  return (
    <SelectionBar
      label="Selected claims"
      count={count}
      onClear={onClear}
      actions={[{ id: "download", label: "Download receipts", icon: "document-download", onSelect: onDownload }]}
      more={[
        { label: "Set or change", items: [{ id: "status", label: "Status", icon: "status-info", onSelect: onStatus }] },
        { label: "Apply an action", items: [{ id: "print", label: "Print claims", icon: "printer", onSelect: onPrint }] },
      ]}
    />
  );
}
```

The bar opens More above itself (`side="top"`). Elsewhere use `side="top"` only where above is the expected place; every menu already flips above its trigger by itself when there is no room below.

### Assign a case to an officer

```tsx
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function Reassign({ assign }: { assign: (id: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" trailingIcon="chevron-down">Reassign</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Reassign to</DropdownMenuLabel>
          <DropdownMenuItem avatar={{ name: "Mukamana Alice" }} description="Senior claims officer" onSelect={() => assign("alice")}>
            Mukamana Alice
          </DropdownMenuItem>
          <DropdownMenuItem avatar={{ name: "Habineza Patrick" }} description="Claims officer" onSelect={() => assign("patrick")}>
            Habineza Patrick
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Search in a long menu: people and teams

More than 7 items, so the field shows by itself. Focus starts in it; ArrowDown moves to the first item shown, ArrowUp on the first item goes back to the field, Enter in the field chooses the first item shown, Escape clears the text, then closes.

```tsx
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Officer = { id: string; name: string; role: string };
type Team = { id: string; name: string; members: string };

export function AssignCase({ officers, teams, assign }: { officers: Officer[]; teams: Team[]; assign: (id: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" leadingIcon="user-add">Assign case</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent text={{ search: "Search people and teams" }}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>People</DropdownMenuLabel>
          {officers.map((o) => (
            <DropdownMenuItem key={o.id} avatar={{ name: o.name }} description={o.role} onSelect={() => assign(o.id)}>
              {o.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Teams</DropdownMenuLabel>
          {teams.map((t) => (
            <DropdownMenuItem key={t.id} avatar={{ name: t.name }} description={t.members} onSelect={() => assign(t.id)}>
              {t.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Translated search

```tsx
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function RelevesMensuels({ months, download }: { months: string[]; download: (m: string) => void }) {
  return (
    <div lang="fr">
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">Télécharger un relevé</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent text={{ search: "Rechercher un mois", noMatches: "Aucun résultat", results: (n) => (n === 1 ? "1 résultat" : `${n} résultats`) }}>
          {months.map((m) => (
            <DropdownMenuItem key={m} onSelect={() => download(m)}>{m}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
```

## Bad examples, with the fix

### Red for an action that deletes nothing

```tsx bad
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost">Uwase Mutoni</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Fix: Sign out is a default item, last, after a DropdownMenuSeparator. Red means "this deletes something"; spend it only there.

### Icons on some items only

```tsx bad
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function StatementMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline">Statement</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem leadingIcon="document-download">Download statement</DropdownMenuItem>
        <DropdownMenuItem>Share statement</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Fix: give every item an icon (`leadingIcon="export"` on Share statement) or remove them all. The component warns in development.

### Radio items beside items with no icon

```tsx bad
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function SortMenu({ sort, onSort, onExport }: { sort: string; onSort: (v: string) => void; onExport: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" size="sm">Claims</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={sort} onValueChange={onSort}>
          <DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="oldest">Oldest first</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onExport}>Export claims</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Fix: radio and checkbox items keep a 16 tick slot before the label, so "Export claims" sits 24 to the left of the sorted labels. Give it an icon (`leadingIcon="export"`), or move it out of the menu. The component warns in development.

### A menu as the product's navigation

```tsx bad
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function MainNav() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" trailingIcon="chevron-down">Menu</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem asChild><Link href="/contributions">Contributions</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/claims">Claims</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/dependants">Dependants</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Fix: the main sections are the SideNav (a drawer with a labelled Menu button on small screens). A menu holds actions on one thing.

### Icon-only trigger without a name

```tsx bad button-icon-only-label
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

export function ClaimMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" size="sm" iconOnly>
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>View claim</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Fix: `aria-label="More actions for claim CLM-0142"`: the action and its object.

### A separate ContextMenu component

The linter cannot catch this; review does. The import names a component RSSB does not have.

```tsx bad
import { ContextMenu, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";

export function DocumentCard() {
  return (
    <ContextMenu>
      <ContextMenuTrigger>Medical report</ContextMenuTrigger>
      <ContextMenuItem>Download</ContextMenuItem>
    </ContextMenu>
  );
}
```

Fix: RSSB has no context-menu component. Put `DropdownMenuContextTrigger` around the card inside a `DropdownMenu` that also has the card's more Button, and use `DropdownMenuItem`.

### Guessed names: a danger variant and onClick

```tsx bad unknown-value unknown-prop
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function DependantMenu({ remove }: { remove: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline">Dependant</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Edit dependant</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="danger" onClick={remove}>Remove dependant</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Fix: `variant="destructive"` and `onSelect` (it also runs on Enter and Space).

### An avatar drawn inside the label

```tsx bad
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export function Officer() {
  return (
    <DropdownMenuItem leadingIcon="user">
      <Avatar size="xs" name="Mukamana Alice" /> Mukamana Alice
    </DropdownMenuItem>
  );
}
```

Review only: the Avatar sits inside the label, so it is read with the name, two leading marks fight for the start and the label no longer lines up. Fix: `avatar` on the item, with the role in `description`.

```tsx
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export function Officer() {
  return (
    <DropdownMenuItem avatar={{ name: "Mukamana Alice" }} description="Senior claims officer">
      Mukamana Alice
    </DropdownMenuItem>
  );
}
```

### A search field built inside the menu

```tsx bad
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SearchField } from "@/components/ui/search-field";

export function OfficerMenu({ officers }: { officers: string[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline">Assign case</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent search={false}>
        <SearchField label="Search officers" placeholder="Search officers" size="sm" landmark={false} />
        {officers.map((o) => (
          <DropdownMenuItem key={o}>{o}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Review only: the field sits among the items inside `role="menu"`, the arrow keys and type-ahead take its keys, and nothing filters or says "No matches". Fix: leave `search` out (on by itself past 7 items) and pass `text={{ search: "Search officers" }}`.
