# Comment thread: rules for agents

The notes people write on a case, a claim or an employer's account, newest first, with a box to add one: who wrote it, when, an Internal badge on staff-only notes, and Edit and Delete on your own. Facts (props, values, tokens) are in [comment-thread.spec.json](comment-thread.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/comment-thread.tsx` to `components/ui/comment-thread.tsx` unchanged (beside `timeline.tsx`, `textarea.tsx`, `checkbox.tsx`, `button.tsx`, `badge.tsx`, `empty-state.tsx`, their files and the no-messages illustration), then:

```tsx
"use client";
import { CommentThread, type CommentThreadNote } from "@/components/ui/comment-thread";

export function CaseNotes({ notes, me, add }: { notes: CommentThreadNote[]; me: string; add: (body: string, options: { internal: boolean }) => void }) {
  return <CommentThread label="Case notes" notes={notes} currentUserId={me} allowInternal onPost={add} />;
}
```

## Rules

1. **Notes people write, not events.** A Comment thread holds what officers, advisers and members write. What happened to the record (status changes, documents, payments) is a [Timeline](timeline.md).
2. **Newest first, composer on top.** Pass `notes` newest first; the component draws the composer above them.
3. **Mark staff-only notes.** Where members or employers can read the case, set `allowInternal`; a note posted with the box ticked comes back with `internal: true` and shows the Internal badge. Never a colour or an icon of your own for it.
4. **Edit and Delete only on your own notes:** give `currentUserId`; the component shows them on notes whose `author.id` matches. Delete asks in place, under the note, so it works in a Drawer too; never open a Modal for it.
5. **`edited: true` once a note changes:** the time reads "10:42 · Edited". Keep the first time.
6. **Plain words only:** no formatting or attachments in a note. Files go on the record as documents.
7. **Read only** (`readOnly`) where people may not write: a member reading messages on a claim, a closed case.
8. **In a Drawer or side panel, `size="sm"`.** Words from the translation files through `text`.

## Good examples

### Case notes for a claims officer

```tsx
"use client";
import { CommentThread, type CommentThreadNote } from "@/components/ui/comment-thread";

export function CaseNotes({ notes, add, change, remove }: { notes: CommentThreadNote[]; add: (body: string, o: { internal: boolean }) => void; change: (id: string, body: string) => void; remove: (id: string) => void }) {
  return <CommentThread label="Case notes" notes={notes} currentUserId="u-mugisha" allowInternal onPost={add} onEdit={change} onDelete={remove} />;
}
```

### Notes beside an employer's account, in a Drawer

```tsx
"use client";
import { CommentThread, type CommentThreadNote } from "@/components/ui/comment-thread";

export function EmployerNotes({ notes, add }: { notes: CommentThreadNote[]; add: (body: string, o: { internal: boolean }) => void }) {
  return <CommentThread label="Notes on Umucyo Builders Ltd" size="sm" notes={notes} currentUserId="u-kamanzi" allowInternal onPost={add} />;
}
```

### A member reading messages on a claim

```tsx
import { CommentThread } from "@/components/ui/comment-thread";

export function MemberView() {
  return (
    <CommentThread
      label="Messages about your claim"
      readOnly
      size="sm"
      notes={[{ id: "m1", author: { id: "rssb", name: "RSSB claims team" }, time: "25 Nov", body: "Please send the hospital discharge summary." }]}
    />
  );
}
```

### In Kinyarwanda

```tsx
"use client";
import { CommentThread, type CommentThreadNote } from "@/components/ui/comment-thread";

export function NotesRw({ notes }: { notes: CommentThreadNote[] }) {
  return (
    <CommentThread
      lang="rw"
      label="Inyandiko ku kirego"
      notes={notes}
      text={{ composerLabel: "Ongeraho inyandiko", post: "Ohereza inyandiko", emptyError: "Andika inyandiko mbere yo kohereza", internal: "Iy'imbere" }}
    />
  );
}
```

## Bad examples, with the fix

### Comments instead of notes

```tsx bad unknown-prop
"use client";
import { CommentThread } from "@/components/ui/comment-thread";

export function Wrong() {
  return <CommentThread label="Case notes" comments={[]} notes={[]} />;
}
```

Fix: the notes are `notes`, newest first.

### A size the thread does not have

```tsx bad unknown-value
"use client";
import { CommentThread } from "@/components/ui/comment-thread";

export function Big() {
  return <CommentThread label="Case notes" notes={[]} size="lg" />;
}
```

Fix: `size="md"` on a page, `"sm"` in a Drawer or side panel.

### Status changes posted as notes (review only)

```tsx bad
"use client";
import { CommentThread } from "@/components/ui/comment-thread";

export function Events() {
  return <CommentThread label="History" readOnly notes={[{ id: "s1", author: { id: "system", name: "System" }, time: "10:42", body: "Status changed to Approved" }]} />;
}
```

Fix: events on the record are a Timeline (with Badges for the status change); keep the thread for what people write.
