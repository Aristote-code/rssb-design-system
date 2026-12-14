# Empty state: rules for agents

An empty state fills a list, a table body, a card or a panel that has nothing to show yet, found no results, or could not load, and gives the next step. Facts (props, values, tokens) are in [empty-state.spec.json](empty-state.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/empty-state.tsx` to `components/ui/empty-state.tsx` unchanged, beside the Icon files (and `button.tsx` for the actions), then:

```tsx
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function NoClaims() {
  return (
    <EmptyState
      icon="receipt-text"
      title="No claims yet"
      description="When you claim a medical or pension benefit, it appears here with its status."
      actions={<Button leadingIcon="add">Start a claim</Button>}
    />
  );
}
```

## Anatomy

| Part | What it is |
|---|---|
| Icon holder | A circle, `empty-state-media` (64) at `md` and `empty-state-media-sm` (48) at `sm`, around an RSSB icon at 24. `empty` and `no-results`: the icon bulk in `icon-brand` on `bg-primary-subtle` (`search-normal` stays linear). `error`: the `status-error` octagon, linear, in `text-error` on `bg-error-subtle`. Decorative. |
| media | A drawing from the RSSB illustration set (`components/illustrations`, 160 by 120) in place of the holder, at both sizes and every screen width. Decorative; it comes alive while the main action, the last in `actions`, is hovered or focused. |
| title | A heading (`h2` by default, `titleAs` sets `h3` or `h4`): `feature-bold` at `md`, `content-bold` at `sm`, `text-primary`. |
| description | One or two sentences: `content-regular` at `md`, `caption-regular` at `sm`, `text-secondary`. Title and description stay within `measure-narrow` (400). |
| actions | At most one Button `primary` and one Button `secondary`, 8 apart; stacked full width below the `sm:` breakpoint. |

Spacing: icon to text 16, title to description 8 (`md`) or 4 (`sm`), text to actions 32 (`md`) or 24 (`sm`). Padding: `md` 64, 32 below the `sm:` breakpoint; `sm` 32 above and below, none at the sides.

## Rules

1. **Variant by what happened.** `empty`: nothing has been created or received yet. `no-results`: a search or filter matched nothing. `error`: the content could not load. Never show any of them while the data is loading: show a Skeleton, then the empty state.
2. **Title says what is (not) here,** in the person's words, sentence case, no full stop: "No claims yet", "No members match “Uwase”", "Statements could not load". Never "No data", "Nothing to see here", "Oops" or "Something went wrong" alone.
3. **Description: why, and what happens next,** in one or two sentences. For `no-results`, name the search or filters and how to widen them. For `error`, what to do, and that the data is safe when it is.
4. **Actions: at most one primary and one secondary Button,** the secondary first in the DOM. No action when the person cannot change anything. A help route is a link, `<Button asChild variant="tertiary"><a href=…>`, never a second main button. `error`: Try again (primary, `loading` while it retries) and Contact RSSB support (link). `no-results`: Clear search or Clear filters (secondary); with two or three filters on, one `outline` "Remove …" Button per filter instead.
5. **One primary Button per view.** An empty state inside a card next to other cards takes a secondary Button.
6. **Always centred; size by place.** `md` (default) on a page, where it fills the rest of the page and sits in its middle, top to bottom as well as side to side (it grows in the AppShell main region; never pad it down by hand). `sm` in a table body (in one row whose cell spans every column, header kept, no card or extra border around it) and inside a Card, side panel or menu. As the only content of a Drawer body or side panel, `sm` fills it and sits in its middle, as `md` does on a page (in a table cell the same classes change nothing). There is no start alignment.
7. **Action size follows the controls around it:** Button `md` on pages and member screens; `sm` only in a dense desktop table or panel used with a pointer.
8. **Icon names the content:** `receipt-text` for claims, `people` for employees, `document-text` for statements. Only RSSB icons; never an emoji or a stock picture. The defaults (`folder-open`, `search-normal`, `status-error`) are for when nothing fits better. The icon shows only when no illustration fits.
9. **Each empty state is made for its scenario: never one empty state reused for everything.** The title, the description, the action and the drawing all say what is missing *here* and what to do about it (no failed messages, no audit entries yet, no members match "Uwase"), never a generic "Nothing here" or "Coming next" with a borrowed drawing. Take the drawing for the scenario from the RSSB illustration set (`components/illustrations`). When the set has none that shows this scenario, draw one following the recipe in `docs/registry/illustrations/README.md` (a miniature of the screen, grey with one accent, from `parts.tsx`), add it to the set and its gallery (Foundations → Illustration) so the next product can use it, and check it beside the rest of the set in light and dark before using it. Never a drawing that only fits one product's words: draw the scenario, not the screen's copy.
10. **Keep the context.** The search field with its query, the filters, the tabs, the toolbar and the section heading stay on screen above the empty state.
11. **Announce, never move focus.** After a search or filter, a polite `role="status"` region says the count or the title. When Try again succeeds and the empty state goes, move focus to the region's heading.
12. **Words come from the translation files.** The component has no words of its own; set `lang` on a passage in another language. Never fix the width of text or truncate a label.
13. **Never restyle.** `className` is for layout only (margin, width, grid placement); colours, padding, gap and type come from the component.

## When not to use an empty state

An empty state is for a region that can rightly be empty and where the person needs a next step. Most places that have nothing to show need less, or nothing.

| Situation | Use instead |
|---|---|
| A page or feature that is not built | Leave it out of the navigation; never a "Coming soon" page. |
| A figure that is zero | The figure itself ("0", with its change), in its StatCard. |
| A chart with no data for the period | The Chart's own empty state (`state="empty"`). |
| A detail that is not known (no failure reason, no second phone) | Leave the row out of the DescriptionList, or one line of text ("No reason given by the operator"). |
| A short section inside a page or drawer with nothing in it (no attempts yet, no notes) | One line of `text-secondary` text under the section title; no drawing, no action. |
| Loading | Skeleton (or TableLoading); never an empty state that flashes before the data. |
| A form field with no value yet | Its placeholder or hint; never an empty state. |

So in a product an empty state appears in a few places only: a list or table that has no records yet, a search or filter with no results, a region that could not load, and a whole page whose only content is empty (a new product with no data).

## Good examples

### First use on a member page

```tsx
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function DependantsPage() {
  return (
    <EmptyState
      icon="profile-2user"
      title="No dependants added"
      description="Add your spouse and children so they are covered by your medical insurance."
      actions={<Button leadingIcon="user-add">Add dependant</Button>}
    />
  );
}
```

### No results under a live search

```tsx
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchField } from "@/components/ui/search-field";

export function MemberSearch({ members }: { members: { id: string; name: string }[] }) {
  const [query, setQuery] = React.useState("");
  const searchRef = React.useRef<HTMLInputElement>(null);
  const found = members.filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="grid gap-16">
      <SearchField ref={searchRef} label="Search members" placeholder="Member ID or name" value={query} onValueChange={setQuery} />
      <p role="status" className="sr-only">
        {found.length === 0 ? `No members match “${query.trim()}”` : `${found.length} members`}
      </p>
      {found.length === 0 && (
        <EmptyState
          size="sm"
          variant="no-results"
          title={`No members match “${query.trim()}”`}
          description="Check the spelling, or search by member ID."
          actions={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                searchRef.current?.focus();
              }}
            >
              Clear search
            </Button>
          }
        />
      )}
    </div>
  );
}
```

### A region that could not load

```tsx
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function HistoryFailed({ retrying, onRetry }: { retrying: boolean; onRetry: () => void }) {
  return (
    <EmptyState
      variant="error"
      titleAs="h3"
      title="Your contribution history could not load"
      description="Your contributions are safe. Try again in a few minutes. If it keeps happening, contact RSSB support."
      actions={
        <>
          <Button asChild variant="tertiary">
            <a href="/help">Contact RSSB support</a>
          </Button>
          <Button leadingIcon="refresh" loading={retrying} onClick={onRetry}>
            Try again
          </Button>
        </>
      }
    />
  );
}
```

### Inside a card, centred

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { NoBankAccountIllustration } from "@/components/illustrations/no-bank-account";

export function BankAccountsCard() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Bank accounts</CardTitle>
      </CardHeader>
      <EmptyState
        size="sm"
        titleAs="h3"
        media={<NoBankAccountIllustration />}
        icon="card"
        title="No bank account added"
        description="Add the account in your name where RSSB pays your pension."
        actions={
          <Button variant="secondary" leadingIcon="card-add">
            Add bank account
          </Button>
        }
      />
    </Card>
  );
}
```

### Two filters, one Remove each

```tsx
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function NoMatchingPayments({ onRemove }: { onRemove: (filter: "month" | "status") => void }) {
  return (
    <EmptyState
      variant="no-results"
      title="No payments match these filters"
      description="There is no pending payment for March 2025. Remove a filter to see more."
      actions={
        <>
          <Button variant="outline" leadingIcon="close" onClick={() => onRemove("month")}>
            Remove March 2025
          </Button>
          <Button variant="outline" leadingIcon="close" onClick={() => onRemove("status")}>
            Remove Pending
          </Button>
        </>
      }
    />
  );
}
```

### Nothing to do: no action

```tsx
import { EmptyState } from "@/components/ui/empty-state";

export function NoPensionPayments() {
  return (
    <EmptyState
      icon="money"
      title="No pension payments yet"
      description="Your first payment is made at the end of the month after your pension is approved."
    />
  );
}
```

### An employer's first declaration, with an illustration

```tsx
import { NoContributionsIllustration } from "@/components/illustrations/no-contributions";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function FirstDeclaration() {
  return (
    <EmptyState
      icon="receipt-add"
      media={<NoContributionsIllustration />}
      title="No declarations yet"
      description="Declare your employees' salaries each month so RSSB can work out their contributions."
      actions={<Button leadingIcon="add">Declare salaries</Button>}
    />
  );
}
```

## Bad examples, with the fix

### Props from another library

```tsx bad unknown-prop
import { EmptyState } from "@/components/ui/empty-state";

export function NoClaims() {
  return <EmptyState heading="No claims yet" image="/empty-box.png" title="No claims yet" />;
}
```

Fix: `title` for the words and `icon` for the picture (`icon="receipt-text"`); `media` only for a drawing from the RSSB illustration set.

### A hand-built empty state with an emoji

```tsx bad colour-literal raw-element
export function NoStatements() {
  return (
    <div className="flex flex-col items-center bg-[#f5f4ff] p-64 text-center">
      <span>📭</span>
      <h2 className="text-feature-bold text-primary">Nothing here!</h2>
      <button>Refresh</button>
    </div>
  );
}
```

Fix: `<EmptyState icon="document-text" title="No statements for 2025" description="Your 2025 statement is ready in January 2026." />`. The component draws the holder, the type and the spacing; the title says what is missing.

### A size the component does not have

```tsx bad unknown-value
import { EmptyState } from "@/components/ui/empty-state";

export function NoEmployees() {
  return <EmptyState size="lg" variant="info" title="No employees declared" />;
}
```

Fix: `size` is `sm` or `md`, `variant` is `empty`, `no-results` or `error`: `<EmptyState icon="people" title="No employees declared" />`.

### Two primary buttons and a joke

The linter cannot catch this; review does. Two primaries leave people unsure where to start, the help route is dressed as a main button, and "Oops" says nothing.

```tsx bad
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function MembersFailed() {
  return (
    <EmptyState
      variant="error"
      title="Oops!"
      actions={
        <>
          <Button>Contact support</Button>
          <Button>Refresh page</Button>
        </>
      }
    />
  );
}
```

Fix: title "Members could not load", a description that says what to do, Try again as the one primary and Contact RSSB support as a link (`<Button asChild variant="tertiary"><a href="/help">…</a></Button>`).

### An empty state before the data has arrived

The linter cannot catch this; review does. While the request runs, the list of claims is empty, so the member reads "No claims yet" about claims they have.

```tsx bad
import { EmptyState } from "@/components/ui/empty-state";

export function Claims({ claims }: { claims: string[] }) {
  if (claims.length === 0) return <EmptyState icon="receipt-text" title="No claims yet" />;
  return <p className="text-content-regular text-primary">{claims.join(", ")}</p>;
}
```

Fix: show a Skeleton while loading, and the empty state only once the request has finished with no claims.
