# First run and empty: rules for agents

A pattern, not a component: a page with nothing on it yet (a new employer with no employees, a member with no claims) and the other reasons a page can be empty (no results, could not load, offline, no access, waiting). It uses layout **L8 First run or empty** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md) and one [EmptyState](empty-state.md) with a drawing from the RSSB illustration set (`@/components/illustrations`). Live page: `/components/first-run`.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't show an empty Table (headers and no rows) or a blank page: show the EmptyState. | render | `pattern/empty-table-headers` |
| Don't leave out `media` when the RSSB set has a drawing for the scenario (claims, employees, statements, documents, payments, results, errors, no access, offline, waiting). | lint | `pattern/empty-no-illustration` |
| Don't give an empty state more than one primary Button, or more than two Buttons: one primary, one secondary before it. | lint | `pattern/empty-two-primaries` |
| Don't blame or use system words ("You have not added anything", "No data", "Oops"): say what will appear here and how to start. | review | `pattern/empty-blame` |
| Don't leave a person who can start with no way to start: the first action is in the EmptyState. | review | `pattern/empty-dead-end` |
| Don't use the nothing-yet state for a search that matched nothing, or for a failed load: `variant` no-results or error, with their own words. | lint | `pattern/empty-wrong-variant` |
| Don't build the empty state from a centred div, an image, a heading and a Button: use EmptyState. | lint | `pattern/empty-hand-built` |
| Don't flash the empty state while data is on its way: a Skeleton first, the EmptyState only when the answer is empty. | render | `pattern/empty-shown-while-loading` |
| Don't hide the PageHeader, tabs, search or filters when the page is empty: they stay above the EmptyState. | render | `pattern/empty-lost-context` |
| Don't greet a first visit with a tour, a carousel or a Modal: the empty state is the welcome. | review | `pattern/empty-tour` |
| Don't give the drawing alt text or make it the message: it is decorative (hidden from screen readers); the title and description carry the meaning. | render | `pattern/empty-illustration-named` |

## Do's

- Keep the page's PageHeader, with the same title as the navigation item.
- Use the drawing for the scenario from the RSSB illustration set, and an icon for phones.
- Title: what is not here yet ("No employees yet"). Description: what will appear and how to start, in one or two sentences.
- Offer the first action when the person can start; offer none when they cannot (waiting, no access).
- Pick the variant by what happened: nothing yet, no results, or could not load.

## Which empty state

| Reason | Variant | Drawing | Action |
|---|---|---|---|
| Nothing yet | empty | The page's own (NoEmployeesIllustration, NoClaimsIllustration…) | The first action, primary. |
| No results | no-results | NoResultsIllustration | Clear the search or filters, secondary. |
| Could not load | error | CouldNotLoadIllustration | Try again, secondary. |
| Offline | error | OfflineIllustration | Try again, secondary. |
| No access | empty | NoAccessIllustration | None: say who can help. |
| Waiting on RSSB | empty | AwaitingReviewIllustration | None: say when it changes. |

## Anatomy

1. **PageHeader**: the page's title as the `h1` and its sentence. No actions: the EmptyState holds the first one.
2. **Tabs, search, filters** (when the page has them): stay in place above the EmptyState.
3. **EmptyState** (size `md`): the drawing and an icon, title, description, actions (one primary, an optional secondary before it).

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton, never the empty state while data is on its way. |
| Empty | Nothing yet: the page's drawing and the first action. |
| No results | `<EmptyState variant="no-results">`: what was searched, how to widen it, Clear. |
| Error | `<EmptyState variant="error">`: the data is safe, Try again. |
| Offline | `<EmptyState variant="error">` with OfflineIllustration: what comes back when the phone is online. |
| Permission denied | NoAccessIllustration, who can help, no action. A whole page they may not open is `<ErrorPage kind="forbidden" inShell>`. |
| Waiting | AwaitingReviewIllustration: what RSSB is doing and when it changes, no action. |

## Breakpoints

| Width | What changes |
|---|---|
| From 640 | The drawing (160 by 120) over the title; Buttons side by side, centred. |
| Below 640 | The icon holder takes the drawing's place; the Buttons stack full width, the main one on top. |

## Writing

- Title: what is not here, sentence case, no full stop ("No claims yet"). Never "No data" or "Nothing to see here".
- Description: what will appear and how to start.
- Actions are verbs with the thing ("Add employee", "Make a claim").
- No results names the search ("No employees match “Mukamana”").
- Kinyarwanda and French run longer: the description wraps inside the measure; never truncate.

## Accessibility

- The drawing is decorative; the title is a heading at the next level under the PageHeader.
- After a search with no results, a status region announces the title; focus stays in the search.
- When Try again works, focus moves to the region's heading.
- Buttons below 640 are full width, so the targets are large.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "first time here / nothing yet" | First run: the page's PageHeader and an EmptyState with its drawing and the first action. |
| "new employer with no employees" | Employees page with NoEmployeesIllustration, Add employee (primary) and Upload a list (secondary). |
| "member with no claims" | Claims page with NoClaimsIllustration and Make a claim. |
| "empty statements page" | Statements page with NoStatementsIllustration; no action when statements come on their own. |
| "search returned nothing" | The no-results variant under the kept search, with Clear search. |
| "registration is pending" | The waiting state with AwaitingReviewIllustration and when the person will hear. |

## Good examples

### No employees yet

```tsx
import { NoEmployeesIllustration } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export function NoEmployeesYet() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader title="Employees" description="The people you declare and pay contributions for." />
      <EmptyState
        icon="profile-2user"
        media={<NoEmployeesIllustration />}
        title="No employees yet"
        description="Add your employees so you can declare their salaries every month."
        actions={
          <>
            <Button variant="secondary" leadingIcon="document-upload">Upload a list</Button>
            <Button leadingIcon="add">Add employee</Button>
          </>
        }
      />
    </div>
  );
}
```

### No results

```tsx
import { NoResultsIllustration } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function NoMatches({ query, onClear }: { query: string; onClear: () => void }) {
  return <EmptyState variant="no-results" media={<NoResultsIllustration />} title={`No employees match "${query}"`} description="Check the spelling, or search by National ID." actions={<Button variant="secondary" onClick={onClear}>Clear search</Button>} />;
}
```

### Offline

```tsx
import { OfflineIllustration } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function Offline({ onRetry }: { onRetry: () => void }) {
  return <EmptyState variant="error" media={<OfflineIllustration />} title="You are offline" description="Your claims show again when your phone is back online." actions={<Button variant="secondary" leadingIcon="refresh" onClick={onRetry}>Try again</Button>} />;
}
```

### Waiting on RSSB, no action

```tsx
import { AwaitingReviewIllustration } from "@/components/illustrations";
import { EmptyState } from "@/components/ui/empty-state";

export function RegistrationChecked() {
  return <EmptyState media={<AwaitingReviewIllustration />} title="Your registration is being checked" description="We will send an SMS within 3 working days. Then you can add employees." />;
}
```

## Bad examples, with the fix

### A hand-built empty state that blames

```tsx bad raw-element unknown-class
export function Empty() {
  return (
    <div className="flex flex-col items-center p-10">
      <h2>No data</h2>
      <p>You have not added any employees.</p>
      <button>Add</button>
    </div>
  );
}
```

Fix: `<EmptyState media={<NoEmployeesIllustration />} title="No employees yet" … />` with "Add employee" (`pattern/empty-hand-built`, `pattern/empty-blame`, `pattern/empty-no-illustration`).

### "No claims" for a failed load (review only)

```tsx bad
import { NoClaimsIllustration } from "@/components/illustrations";
import { EmptyState } from "@/components/ui/empty-state";

export function Claims({ failed }: { failed: boolean }) {
  return failed ? <EmptyState media={<NoClaimsIllustration />} title="No claims yet" /> : null;
}
```

Fix: a failed load is `<EmptyState variant="error">` with CouldNotLoadIllustration and Try again (`pattern/empty-wrong-variant`).
