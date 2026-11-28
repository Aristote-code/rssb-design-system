# Command menu: rules for agents

The product's search and quick actions in a dialog, opened from the Top bar's search button or with ⌘K / Ctrl K: a search box, results in named groups, recent searches while the box is empty, the arrow keys and Enter. Built on the RSSB [Modal](modal.md) (ModalContent lg) with the WAI-ARIA APG combobox pattern inside. Facts (props, values, tokens) of CommandMenu and every part are in [command-menu.spec.json](command-menu.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/command-menu.tsx` to `components/ui/command-menu.tsx` unchanged (it needs `modal.tsx`, the Button, Icon, Spinner and EmptyState), then:

```tsx
import { useState } from "react";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/components/ui/command-menu";
import { TopBarSearchTrigger } from "@/components/ui/top-bar";

const PAGES = ["Contributions", "Claims", "Statements"];

export function ProductSearch({ go }: { go: (page: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pages = PAGES.filter((p) => p.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <TopBarSearchTrigger label="Search members, claims and pages" onClick={() => setOpen(true)} />
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        label="Search members, claims and pages"
        query={query}
        onQueryChange={setQuery}
      >
        <CommandMenuGroup heading="Pages">
          {pages.map((p) => (
            <CommandMenuItem key={p} icon="document-text" onSelect={() => go(p)}>
              {p}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        {pages.length === 0 && <CommandMenuEmpty query={query} />}
      </CommandMenu>
    </>
  );
}
```

## Parts

| Part | What it is | Props |
|---|---|---|
| CommandMenu | The dialog (ModalContent lg), the search row, the results list, the key bar | open, onOpenChange, label, query, onQueryChange, loading, hideKeyHints, text, lang |
| CommandMenuGroup | A named set of results (role="group"); draws nothing when empty | heading |
| CommandMenuItem | One result (role="option"): icon, label, description, shortcut chips | icon, description, shortcut, onSelect, closeOnSelect, disabled |
| CommandMenuEmpty | Nothing matches: an EmptyState sm (no-results) quoting the query | query, title, description |

## Rules

1. **One per product, for search across the product.** Open it from `TopBarSearchTrigger` (click and ⌘K / Ctrl K). Search inside one page or table is a SearchField; choosing a value in a form is a Select; a short list of actions on one thing is a Dropdown menu.
2. **The product filters.** CommandMenu is controlled: read the text from `onQueryChange`, render only the matching groups and items, and clear the query when it closes. A group with no items draws nothing, so pass every group and let it disappear.
3. **Groups in a fixed order:** Recent searches (only while the box is empty), Pages, Members, Claims, Actions. The heading is a plural noun; never more than about 8 results per group before "See all" on the results page.
4. **A result's label is what people typed for** (a name, a claim number, a page title); the description tells similar results apart (member ID and employer, claim type and status). One icon per kind of result: `user` for members, `receipt-text` for claims, the page's own icon for pages, `clock` for recent searches.
5. **Choosing closes.** Enter or a press runs `onSelect` and closes the menu; focus returns to the search button. `closeOnSelect={false}` only for an action that changes the results (Clear recent searches).
6. **Loading and nothing found.** Results from the server: `loading` (a Spinner in the search row, "Searching" announced) and keep the last results until the new ones arrive. Render `CommandMenuEmpty` only once the answer is in, and say what to try instead.
7. **Shortcut chips** only for keys that really work anywhere in the product (`shortcut={["G", "C"]}`); never decoration.
8. **Words** come from `text` and `label` (translation files); set `lang` when the menu's language differs from the page.
9. **Never restyle.** The menu takes no className; its width (dialog-lg-width), height (dialog-max-height), colours and type come from the component.

## Good examples

### Members from the server

```tsx
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/components/ui/command-menu";

type Member = { id: string; name: string };

export function MemberSearch({ open, onOpenChange, query, onQueryChange, loading, members, onOpenMember }: { open: boolean; onOpenChange: (o: boolean) => void; query: string; onQueryChange: (q: string) => void; loading: boolean; members: Member[]; onOpenMember: (id: string) => void }) {
  return (
    <CommandMenu open={open} onOpenChange={onOpenChange} label="Search members by name or member ID" query={query} onQueryChange={onQueryChange} loading={loading}>
      <CommandMenuGroup heading="Members">
        {members.map((m) => (
          <CommandMenuItem key={m.id} icon="user" description={m.id} onSelect={() => onOpenMember(m.id)}>
            {m.name}
          </CommandMenuItem>
        ))}
      </CommandMenuGroup>
      {!loading && members.length === 0 && <CommandMenuEmpty query={query} />}
    </CommandMenu>
  );
}
```

### Recent searches while the box is empty

```tsx
import { CommandMenu, CommandMenuGroup, CommandMenuItem } from "@/components/ui/command-menu";

export function SearchWithRecent({ open, onOpenChange, query, onQueryChange, recent }: { open: boolean; onOpenChange: (o: boolean) => void; query: string; onQueryChange: (q: string) => void; recent: string[] }) {
  return (
    <CommandMenu open={open} onOpenChange={onOpenChange} label="Search members, claims and pages" query={query} onQueryChange={onQueryChange}>
      {query === "" && (
        <CommandMenuGroup heading="Recent searches">
          {recent.map((r) => (
            <CommandMenuItem key={r} icon="clock" onSelect={() => onQueryChange(r)} closeOnSelect={false}>
              {r}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
      )}
    </CommandMenu>
  );
}
```

### Actions with real shortcuts

```tsx
import { CommandMenu, CommandMenuGroup, CommandMenuItem } from "@/components/ui/command-menu";

export function QuickActions({ open, onOpenChange, query, onQueryChange, onNewClaim, onPay }: { open: boolean; onOpenChange: (o: boolean) => void; query: string; onQueryChange: (q: string) => void; onNewClaim: () => void; onPay: () => void }) {
  return (
    <CommandMenu open={open} onOpenChange={onOpenChange} label="Search pages and actions" query={query} onQueryChange={onQueryChange}>
      <CommandMenuGroup heading="Actions">
        <CommandMenuItem icon="receipt-add" shortcut={["C"]} onSelect={onNewClaim}>
          Submit a claim
        </CommandMenuItem>
        <CommandMenuItem icon="wallet-money" shortcut={["P"]} onSelect={onPay}>
          Pay a contribution
        </CommandMenuItem>
      </CommandMenuGroup>
    </CommandMenu>
  );
}
```

### Translated, with a result that is not available

```tsx
import { CommandMenu, CommandMenuGroup, CommandMenuItem } from "@/components/ui/command-menu";

export function RechercheFr({ open, onOpenChange, query, onQueryChange }: { open: boolean; onOpenChange: (o: boolean) => void; query: string; onQueryChange: (q: string) => void }) {
  return (
    <CommandMenu
      open={open}
      onOpenChange={onOpenChange}
      label="Rechercher des pages"
      query={query}
      onQueryChange={onQueryChange}
      lang="fr"
      text={{ close: "Fermer", loading: "Recherche en cours", move: "pour se déplacer", open: "pour ouvrir", dismiss: "pour fermer" }}
    >
      <CommandMenuGroup heading="Pages">
        <CommandMenuItem icon="money">Cotisations</CommandMenuItem>
        <CommandMenuItem icon="receipt-text" disabled description="Disponible après votre premier mois de cotisation">
          Demandes de remboursement
        </CommandMenuItem>
      </CommandMenuGroup>
    </CommandMenu>
  );
}
```

## Bad examples, with the fix

### A width and colours set by hand, and a prop the menu does not have

```tsx bad unknown-prop arbitrary-length
import { CommandMenu } from "@/components/ui/command-menu";

export function WideSearch() {
  return (
    <CommandMenu open label="Search" query="" onQueryChange={() => {}} onOpenChange={() => {}} className="max-w-[900px]" placeholder="Type to search">
      {null}
    </CommandMenu>
  );
}
```

Fix: the menu takes no className and no placeholder: `label` is both the name and the placeholder, and the width is dialog-lg-width (640).

### An icon from another library and a raw button as a result

```tsx bad icon-import raw-element
import { Search } from "lucide-react";
import { CommandMenu, CommandMenuGroup } from "@/components/ui/command-menu";

export function Results() {
  return (
    <CommandMenu open label="Search" query="" onQueryChange={() => {}} onOpenChange={() => {}}>
      <CommandMenuGroup heading="Pages">
        <button>
          <Search /> Claims
        </button>
      </CommandMenuGroup>
    </CommandMenu>
  );
}
```

Fix: every result is a `CommandMenuItem` (role="option", reached with the arrow keys) with `icon="receipt-text"` from the RSSB set.

### A search inside a table opened as a command menu

```tsx bad
import { CommandMenu, CommandMenuGroup, CommandMenuItem } from "@/components/ui/command-menu";

export function FilterClaims({ rows }: { rows: string[] }) {
  return (
    <CommandMenu open label="Filter claims in this table" query="" onQueryChange={() => {}} onOpenChange={() => {}}>
      <CommandMenuGroup heading="Rows">
        {rows.map((r) => (
          <CommandMenuItem key={r}>{r}</CommandMenuItem>
        ))}
      </CommandMenuGroup>
    </CommandMenu>
  );
}
```

Fix (review only): filtering rows that are already on the page is a SearchField in the table's toolbar; the command menu searches the whole product.
