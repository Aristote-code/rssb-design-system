# Support record: rules for agents

A pattern, not a component: a call-centre agent or field officer finds the person who is calling and helps them (look up, read the record, read and log the notes). It uses layout **L3 Record detail** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [Lookup](lookup.md), [PageHeader](page-header.md), [Badge](badge.md), [Tabs](tabs.md), [Card](card.md) with [DescriptionList](description-list.md), and a [CommentThread](comment-thread.md) of notes. Live page: `/components/support-record`.

**The decisions this page settles:** the Lookup stays at the top for the next caller and takes an ID, an RSSB number or a phone; the notes sit beside the record on a wide screen (never in a tab) and follow it in one column on a phone; notes are a CommentThread with internal notes marked; sensitive changes are forms, not edits on the call screen; one caller at a time.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't make the agent go back to a search page for the next caller: the Lookup stays at the top of the record. | review | `pattern/support-search-page` |
| Don't hide the notes in a tab on a wide screen: the thread sits beside the record so it is read and written on any tab. | review | `pattern/support-notes-in-tab` |
| Don't build the notes from a Textarea and a list: CommentThread (author, time, Internal, edit your own). | lint | `pattern/support-notes-textarea` |
| Don't let staff write notes the member could read without saying so: allowInternal, and internal notes carry the Internal Badge. | lint | `pattern/support-internal-unmarked` |
| Don't give one field per kind of number: one Lookup takes a National ID, an RSSB number or a phone number. | review | `pattern/support-search-fields` |
| Don't let an agent change bank details or an ID from the call screen: those changes are a form that checks documents (the Form or wizard pattern), opened from the record's actions. | review | `pattern/support-edit-in-place` |
| Don't open the record without its status: the header's Badge with its icon (Receiving pension, Payments stopped). | lint | `pattern/support-no-status` |
| Don't answer a search with a blank area: LookupResult says what was searched and what to try. | review | `pattern/support-not-found-blank` |
| Don't open several callers' records in tabs of the page: one caller at a time; the next Lookup replaces the record. | review | `pattern/support-two-records` |
| Don't list notes oldest first: the newest is on top, where the agent reads first. | review | `pattern/support-notes-oldest-first` |
| Don't show a protected record to everyone: the permission-denied state names the team to pass the caller to. | review | `pattern/support-protected-open` |
| Don't keep the side panel on a phone: below 1024 the notes follow the record in one column. | render | `pattern/support-phone-panel` |

## Do's

- Search by what callers know: their phone number works as well as an ID.
- Put the record's status and the next payment where the agent sees them first.
- Prefill the author and the time of a note; the agent writes only what was said.
- Use the same Tabs as the Record detail of that kind of record.
- Give a protected record a way to transfer the caller.

## Anatomy

1. **Lookup**: One field for a National ID, RSSB number or phone, always at the top.
2. **PageHeader (record header)**: The person's name, the status Badge with its icon, the number and phone as meta.
3. **Tabs**: Overview, Payments, Claims: views read one at a time (Record detail's rule).
4. **Card with DescriptionList**: The facts the caller asks about: the amount, the next payment, the bank.
5. **Card with CommentThread**: Call notes beside the record: newest first, Internal for staff only, the composer at the top.

## States

| State | What the screen shows |
|---|---|
| Loading | The Lookup's loading result: the field stays editable, the result says what it is looking up. |
| Empty | No notes yet: the thread's EmptyState with NoMessagesIllustration; the composer is ready. |
| No results | Nobody found: LookupResult not-found with what was searched and what to try. |
| Error | The record or a note could not load or save: an Alert in that area with Try again; the note's words are kept. |
| Permission denied | A protected record: an EmptyState with NoAccessIllustration and the team to transfer the caller to. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The record and the notes Card side by side under the Lookup. |
| 640 to 1023 | The notes Card moves under the record; the Tabs scroll sideways. |
| Below 640 | One column, no Tabs: header, facts, notes; the back link returns to the search. |

## Writing

- The Lookup's label lists what it takes: "National ID, RSSB number or phone".
- Notes say what was asked and what was done: "Asked why the October pension was late. Paid on 2 November."
- Statuses are what the person is in: "Receiving pension", "Payments stopped".
- Times are relative today ("10:42") and dated after ("12 Nov 2026").
- Notes are written in the language of the call; the interface around them follows the agent's language.

## Accessibility

- The Lookup is a search form with its label; its result region is announced.
- The notes thread is a named region (Call notes for the person); each note has its author and time.
- Internal is a word in a Badge, never colour alone.
- Tabs follow the tabs pattern: arrow keys move, the panel is named by its tab.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "call-centre case with notes" | Support record: Lookup at the top, record with Tabs, CommentThread beside it. |
| "member profile / find a member" | Support record for the call centre; Record detail when the person is opened from a list. |
| "customer service screen" | Support record: one Lookup for ID or phone, the status first, notes newest first. |
| "log a phone call on a member" | The notes Card of the Support record: post a note, Internal for staff only. |
| "field officer looks up a pensioner" | Support record on a phone: one column, header, facts, notes. |

## Good examples

### One Lookup for every number a caller knows

```tsx
"use client";
import { Lookup } from "@/components/ui/lookup";

export function FindCaller({ onLookup }: { onLookup: (q: string) => void }) {
  return <Lookup label="National ID, RSSB number or phone" onLookup={onLookup} />;
}
```

### The record header with its status

```tsx
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

export function CallerHeader() {
  return (
    <PageHeader
      titleAs="h2"
      icon="profile-circle"
      title="Kamikazi Eliane"
      badge={<Badge size="md" variant="success" showIcon>Receiving pension</Badge>}
      meta={["RSSB number 10467015E", "+250 788 552 019"]}
      divider={false}
    />
  );
}
```

### Call notes beside the record

```tsx
"use client";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CommentThread, type CommentThreadNote } from "@/components/ui/comment-thread";

export function CallNotes({ notes, add }: { notes: CommentThreadNote[]; add: (body: string, o: { internal: boolean }) => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h3">Call notes</CardTitle>
      </CardHeader>
      <CommentThread label="Call notes for Kamikazi Eliane" size="sm" notes={notes} currentUserId="u9" allowInternal onPost={add} />
    </Card>
  );
}
```

### Nobody found

```tsx
"use client";
import { Lookup, LookupResult } from "@/components/ui/lookup";

export function NotFound({ onLookup }: { onLookup: (q: string) => void }) {
  return (
    <Lookup label="National ID, RSSB number or phone" defaultValue="0788000000" onLookup={onLookup}>
      <LookupResult status="not-found" query="0788000000" />
    </Lookup>
  );
}
```

## Bad examples, with the fix

### Notes from a textarea and a list

```tsx bad raw-element
export function Notes() {
  return (
    <div>
      <textarea placeholder="Add a note" />
      <button>Save</button>
      <ul>
        <li>Called about payment</li>
      </ul>
    </div>
  );
}
```

Fix: a CommentThread with the author, the time and Internal for staff-only notes (`pattern/support-notes-textarea`, `pattern/support-internal-unmarked`).

### Notes behind a tab on a wide screen (review only)

```tsx bad
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function NotesTab() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Member record">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview</TabsContent>
      <TabsContent value="notes">Notes</TabsContent>
    </Tabs>
  );
}
```

Fix: from 1024 the notes Card sits beside the record, so the agent reads and logs a note on any tab (`pattern/support-notes-in-tab`).
