# Search field: rules for agents

A search box for a list, a table or a page: find a member by name or member ID, filter claims, search the help centre. Facts (props, values, states) are in [search-field.spec.json](search-field.spec.json), generated from the code; this file says how to use it. Copy `docs/registry/ui/search-field.tsx`, `docs/registry/ui/field.tsx` and `docs/registry/ui/button.tsx` to `components/ui/` unchanged (with the Icon files and `lib/cn.ts`), then:

```tsx
import { SearchField } from "@/components/ui/search-field";

export function MemberSearch() {
  return <SearchField label="Search members" placeholder="Member ID or name" name="q" />;
}
```

## Rules

1. **Use SearchField for finding things**, never Input with a magnifier: it brings the `<search>` landmark, Clear, Escape and the search keyboard. An answer the person gives in a form (their member ID) is an Input.
2. **The `label` says what is searched**, specific and translated: "Search members", "Search claims", never "Search" alone. It names the input and the landmark. `hideLabel` (default) keeps it for screen readers only; set `hideLabel={false}` where the page does not already make the purpose clear. No "(Optional)": a search is never a question.
3. **The `placeholder` says what can be typed**: "Member ID or name", "Claim number or member name", "e.g. pension age". Never "Search" or "Search anything", and keep it short: a placeholder cannot wrap.
4. **Live or submitted.** A search that filters a list already on the page runs as people type: `value` and `onValueChange`, no button. A server lookup runs on submit: `submitLabel` ("Search", "Find member") and `onSearch`, which Enter also calls.
5. **The submit Button sits beside the box, never inside it**, and the component draws it at the field's `size`. `submitVariant` is `primary` when finding is the view's main action, `outline` or `secondary` when the view already has a primary button. Never a magnifier button in the box, and no other action inside the box: Clear is the only one. The Button keeps its whole label; the box keeps at least `search-field-min-width` (192), and in a row too narrow for both the Button wraps under the box. Keep `submitLabel` to a word or two on phones so it stays beside the box.
6. **One landmark per distinct search.** Keep `landmark` (default true) for a page's or a panel's search. Set `landmark={false}` for a search inside another landmark that filters what is next to it, such as a table toolbar.
7. **Announce results, never move focus to them.** Put the count in a polite `role="status"` region ("12 members found"); for a live search, update it 300 ms after typing stops. Focus stays in the box.
8. **No results is a status, not an error.** Say what was searched and what to try ("No members match "Mukamanaa". Check the spelling or search by member ID."), and offer Clear search. `error` is only for a rule the search needs ("Enter at least 3 letters of the name"); it sits under the box.
9. **Size by context, and match the row.** `md` (40, default) on pages and panels; `lg` (48) on mobile screens and for a page's main search (the help centre); `sm` (36) only in pointer-first desktop table toolbars. Filter, Download and Cancel Buttons beside it take the same `size`.
10. **On a phone**, open the search full width at `lg` with a ghost Button "Cancel" beside it, same size; Cancel closes the search and puts focus back on what opened it.
11. **Suggestions under the box are a [Combobox](combobox.md)**: a list of matches to choose one from as people type. Never build a suggestion list on SearchField.
12. **Words come from the translation files:** `label`, `placeholder` and `submitLabel` on the field; Clear's name ("Clear search") is `clearSearch` in the one `FieldTextProvider` that translates every form control (`text={{ clear }}` only to name one search on its own, "Clear member search"). Set `lang` on a passage in another language.
13. **Never restyle.** `className` is layout only, on the landmark: margin, grid placement, `min-w-0 flex-1` in a toolbar. Never colour, height, padding, radius or font.

## Good examples

### Find a member on submit

A staff tool searches the member register on the server. An empty search gets an error; the count is announced.

```tsx
import * as React from "react";
import { SearchField } from "@/components/ui/search-field";

export function FindMember({ find }: { find: (query: string) => Promise<number> }) {
  const [error, setError] = React.useState<string | undefined>();
  const [status, setStatus] = React.useState("");

  async function search(query: string) {
    if (!query.trim()) {
      setError("Enter a member ID or name to search");
      return;
    }
    setError(undefined);
    const found = await find(query.trim());
    setStatus(found === 1 ? "1 member found" : `${found} members found`);
  }

  return (
    <div className="grid gap-16">
      <SearchField label="Find a member" placeholder="Member ID or name" name="q" submitLabel="Find member" error={error} onSearch={search} />
      <p role="status" className="text-caption-medium text-secondary">
        {status}
      </p>
    </div>
  );
}
```

### Filter claims as people type

No button; the count settles 300 ms after the last key.

```tsx
import * as React from "react";
import { SearchField } from "@/components/ui/search-field";

export function ClaimsSearch({ query, onQueryChange, count }: { query: string; onQueryChange: (q: string) => void; count: number }) {
  const [announced, setAnnounced] = React.useState("");
  React.useEffect(() => {
    const timer = setTimeout(() => setAnnounced(count === 1 ? "1 claim" : `${count} claims`), 300);
    return () => clearTimeout(timer);
  }, [count]);

  return (
    <div className="grid gap-8">
      <SearchField label="Search claims" placeholder="Claim number or member name" name="q" value={query} onValueChange={onQueryChange} />
      <p role="status" className="text-caption-medium text-secondary">
        {announced}
      </p>
    </div>
  );
}
```

### A table toolbar

`sm` controls in one row; the search filters the table inside the roster's region, so it is not a landmark of its own.

```tsx
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";

export function RosterToolbar({ query, onQueryChange }: { query: string; onQueryChange: (q: string) => void }) {
  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
      <SearchField
        size="sm"
        landmark={false}
        label="Search employees"
        placeholder="Name or member ID"
        value={query}
        onValueChange={onQueryChange}
        className="min-w-0 flex-1"
      />
      <div className="flex gap-8">
        <Button size="sm" variant="outline" leadingIcon="filter">
          Filter
        </Button>
        <Button size="sm" variant="outline" leadingIcon="document-download">
          Download
        </Button>
      </div>
    </div>
  );
}
```

### The help centre's main search

The search is the page's purpose: `lg`, with a Search button and an example placeholder.

```tsx
import { SearchField } from "@/components/ui/search-field";

export function HelpSearch({ onSearch }: { onSearch: (query: string) => void }) {
  return <SearchField size="lg" label="Search help" placeholder="e.g. pension age" name="q" submitLabel="Search" onSearch={onSearch} />;
}
```

### No results, with a way back

The message is a status, not an error; Clear search puts focus back in the box.

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";

export function MemberResults({ query, setQuery, count }: { query: string; setQuery: (q: string) => void; count: number }) {
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <div className="grid gap-16">
      <SearchField ref={input} label="Search members by name" placeholder="Member ID or name" value={query} onValueChange={setQuery} />
      <div role="status" className="grid gap-4">
        {count === 0 ? (
          <>
            <p className="text-content-accent text-primary">No members match &quot;{query.trim()}&quot;</p>
            <p className="text-caption-regular text-secondary">Check the spelling or search by member ID.</p>
          </>
        ) : null}
      </div>
      {count === 0 ? (
        <div className="flex">
          <Button
            variant="tertiary"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
          >
            Clear search
          </Button>
        </div>
      ) : null}
    </div>
  );
}
```

### Search on a phone, with Cancel

Full width at `lg`; Cancel is a ghost Button of the same size, outside the box.

```tsx
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";

export function MobileContributionSearch({ query, setQuery, onCancel }: { query: string; setQuery: (q: string) => void; onCancel: () => void }) {
  return (
    <div className="flex items-center gap-8">
      <SearchField size="lg" label="Search your contributions" placeholder="Month or employer" value={query} onValueChange={setQuery} className="min-w-0 flex-1" />
      <Button size="lg" variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}
```

### Translated words

Clear's name comes from the `FieldTextProvider` around the app or form, with the words of every other form control.

```tsx
import { FieldTextProvider } from "@/components/ui/field";
import { SearchField } from "@/components/ui/search-field";

const fr = { clearSearch: "Effacer la recherche", optional: "(Facultatif)", errorPrefix: "Erreur :" };

export function FrenchMemberSearch({ onSearch }: { onSearch: (query: string) => void }) {
  return (
    <FieldTextProvider text={fr}>
      <div lang="fr">
        <SearchField label="Rechercher des membres" placeholder="Numéro de membre ou nom" submitLabel="Rechercher" name="q" onSearch={onSearch} />
      </div>
    </FieldTextProvider>
  );
}
```

## Bad examples, with the fix

### A hand-made search box

```tsx bad raw-element arbitrary-length
import { Icon } from "@/components/ui/icon";

export function MemberSearch() {
  return (
    <div className="relative">
      <Icon name="search-normal" size={20} className="absolute" />
      <input type="search" placeholder="Search" className="h-[42px] w-full rounded-md" />
    </div>
  );
}
```

Fix: SearchField draws the box, the magnifier, Clear and the landmark, and the label says what is searched.

```tsx
import { SearchField } from "@/components/ui/search-field";

export function MemberSearch() {
  return <SearchField label="Search members" placeholder="Member ID or name" name="q" />;
}
```

### Props from another library

```tsx bad unknown-prop unknown-value
import { SearchField } from "@/components/ui/search-field";

export function ClaimSearch({ onSubmit }: { onSubmit: (q: string) => void }) {
  return <SearchField label="Search claims" placeholder="Claim number" allowClear enterButton="Search" onSubmit={onSubmit} size="small" />;
}
```

Fix: Clear is built in; `submitLabel`, `onSearch` and `size` from [search-field.spec.json](search-field.spec.json).

```tsx
import { SearchField } from "@/components/ui/search-field";

export function ClaimSearch({ onSearch }: { onSearch: (q: string) => void }) {
  return <SearchField label="Search claims" placeholder="Claim number or member name" submitLabel="Search" onSearch={onSearch} size="sm" />;
}
```

### A search restyled as a grey pill

```tsx bad arbitrary-length
import { SearchField } from "@/components/ui/search-field";

export function EmployerSearch() {
  return <SearchField label="Search employers" placeholder="Employer name or TIN" className="h-[42px] rounded-full bg-subtle" />;
}
```

Fix: one field look for every field (`bg-surface` with a `border-soft` edge and `shadow-control`, `radius-md`); the height comes from `size`.

```tsx
import { SearchField } from "@/components/ui/search-field";

export function EmployerSearch() {
  return <SearchField label="Search employers" placeholder="Employer name or TIN" />;
}
```

### A generic label, and no results shown as an error

The linter cannot catch this; review does.

```tsx bad
import { SearchField } from "@/components/ui/search-field";

export function MemberSearch({ count }: { count: number }) {
  return <SearchField label="Search" placeholder="Search" error={count === 0 ? "No results" : undefined} />;
}
```

Fix: a label and placeholder that say what is searched, and no results as a status with a suggestion.

```tsx
import { SearchField } from "@/components/ui/search-field";

export function MemberSearch({ count, query }: { count: number; query: string }) {
  return (
    <div className="grid gap-8">
      <SearchField label="Search members" placeholder="Member ID or name" />
      <p role="status" className="text-caption-regular text-secondary">
        {count === 0 ? `No members match "${query}". Check the spelling or search by member ID.` : ""}
      </p>
    </div>
  );
}
```

### Clear's name in its own prop

```tsx bad unknown-prop
import { SearchField } from "@/components/ui/search-field";

export function MemberSearch() {
  return <SearchField label="Search members" placeholder="Member ID or name" clearLabel="Clear member search" />;
}
```

Fix: `text={{ clear: "Clear member search" }}`. `submitLabel` stays its own prop: it is the button's words, chosen per search. The old prop still works for one release.
