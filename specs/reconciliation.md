# Reconciliation: rules for agents

A pattern, not a component: an officer compares two or three versions of the same thing and settles which is right (duplicate member records, applicants who claim the same dependants, a declaration against the payroll). It uses layout **L4 Review and decide** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [Alert](alert.md), a comparison [Table](table.md) with [Badge](badge.md) results, a [RadioGroup](radio.md) of [CardSelectable](card.md) options, [Textarea](textarea.md), a sticky [ActionFooter](action-footer.md) and the decision [Modal](modal.md). Live page: `/components/reconciliation`.

**The decisions this page settles:** the versions sit side by side in one Table, one column each, named by their source; every row says Same or Differs in words; the officer chooses with selectable cards, never two Buttons; nothing merges automatically; merging asks in a Modal; Not the same person always works; the decision is recorded.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't make the officer compare across two tabs, two pages or two Drawers: the versions sit side by side in one Table, one column each. | review | `pattern/reconcile-two-screens` |
| Don't mark a difference by colour alone (red text, a tinted cell, a dot): every row says Same or Differs in a Badge with its icon. | lint | `pattern/reconcile-colour-only` |
| Don't head a column "A" and "B": name each version by its source and number (Record 10233419K, Civil register, Habimana Paul). | review | `pattern/reconcile-unnamed-columns` |
| Don't merge or choose automatically on a match: the system finds the possible match; the officer decides, with a reason. | review | `pattern/reconcile-auto-decide` |
| Don't offer the choice as two Buttons (Keep A, Keep B): one RadioGroup of CardSelectable options saying what each holds, then one decision Button. | lint | `pattern/reconcile-choice-buttons` |
| Don't merge without a Modal that says what moves, what closes and that it cannot be undone. | review | `pattern/reconcile-silent-merge` |
| Don't force a merge: Not the same person always works and is recorded too. | review | `pattern/reconcile-forced-merge` |
| Don't truncate values in the comparison (`truncate`, `line-clamp`): the difference is often at the end of a name or a number. | lint | `pattern/reconcile-truncated` |
| Don't leave the officer to count: the footer's start says "2 of 6 details differ" in a status region. | lint | `pattern/reconcile-no-count` |
| Don't compare more than three versions at once: pick two from the list first; four columns of values no longer read side by side. | review | `pattern/reconcile-too-many` |
| Don't let the decision scroll away under a long comparison: the ActionFooter is `position="sticky"`. | render | `pattern/reconcile-footer-scrolls` |
| Don't lose the decision: who decided, when, which version and why go in the record's history. | review | `pattern/reconcile-no-history` |

## Do's

- Say at the top why these versions were put together (Match on National ID).
- Put the details that decide it (ID number, date of birth) first in the Table.
- In each option, say what the person keeps: months of contributions, open claims.
- After the decision, show it in the header Badge and an Alert with who decided.
- Send what cannot be settled here to the team that can, with one Button.

## Anatomy

1. **PageHeader (record header)**: Back to the list of possible matches, the title, one status Badge with its icon, why they matched and when as meta.
2. **Alert (info or warning)**: What the officer must settle, in one sentence.
3. **Table (the comparison)**: One row per detail, one column per version named by its source, and a last column with Same or Differs as a Badge. Stacks on a phone.
4. **RadioGroup of CardSelectable**: Which version to keep, each with a description of what it holds.
5. **Textarea**: Why, for the history.
6. **ActionFooter (sticky)**: start: the count of differences (role status). Not the same person (outline), Merge records (primary).
7. **Modal (the decision)**: What moves, what closes, that it cannot be undone; Cancel and the verb.

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton of the header and the comparison rows. |
| Empty | No possible matches in the queue: an EmptyState with NoResultsIllustration saying when new matches come. |
| No results | A search of the possible matches finds nothing: the List page's no-results state, with the search kept. |
| Error | The merge did not save: an assertive Alert says nothing moved; the choice and the reason are kept. |
| Permission denied | Someone who may not merge: an EmptyState with NoAccessIllustration, who can, and what this person can still do. |
| Resolved | An Alert success with who decided and what moved, and the way to the record that stays. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The comparison Table at full width; the two option cards side by side. |
| 640 to 1023 | The Table scrolls sideways inside its frame if the values are long; the option cards stay side by side. |
| Below 640 | The Table stacks (one card per detail or per person); the option cards stack; the footer's Buttons stack, the main one on top. |

## Writing

- Columns are named by source and number: "Record 10233419K (2019)", "Civil register".
- The result of a row is one word: "Same" or "Differs".
- Options start with the verb: "Keep 10233419K", and say what they hold.
- The Modal says what cannot be undone in those words.
- Kinyarwanda and French source names are long: column headings wrap; never abbreviate them.

## Accessibility

- The comparison has a caption; each version is a column header, so a screen reader reads the source with every value.
- Same and Differs are words in the Badge, with its icon; never colour alone.
- The choice is one RadioGroup with a legend; its error is linked and read on submit.
- The count of differences is a status region, and the decision Button points to it.
- The Modal traps focus and returns it to Merge records.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "compare applicants" | Reconciliation: the applicants as columns, one row per claimed detail or dependant, Same or Differs, then the decision. |
| "resolve duplicate members" | Reconciliation: the two records side by side, the record to keep as selectable cards, a reason, Merge records with a Modal. |
| "survivors claim the same dependants" | Reconciliation with the civil register as a third column; Ask for documents when it cannot be settled. |
| "check a declaration against the payroll" | Reconciliation: declared and payroll as columns per employee, Differs rows first, then Accept or Send back. |
| "side by side comparison screen" | Reconciliation: one Table, never two panels or two tabs, at most three versions. |

## Good examples

### The comparison, one column per version

```tsx
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const ROWS = [
  { field: "Name", a: "Niyonsaba Jean Paul", b: "Niyonsaba Jean-Paul" },
  { field: "Date of birth", a: "14 March 1985", b: "14 March 1985" },
];

export function CompareRecords() {
  return (
    <Table>
      <TableCaption>Compare the two records</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Detail</TableHead>
          <TableHead>Record 10233419K (2019)</TableHead>
          <TableHead>Record 10577102F (2024)</TableHead>
          <TableHead>Compared</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((r) => (
          <TableRow key={r.field}>
            <TableCell primary>{r.field}</TableCell>
            <TableCell>{r.a}</TableCell>
            <TableCell>{r.b}</TableCell>
            <TableCell>{r.a === r.b ? <Badge variant="neutral" showIcon>Same</Badge> : <Badge variant="warning" showIcon>Differs</Badge>}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

### The choice as selectable cards

```tsx
import { CardSelectable } from "@/components/ui/card";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function KeepWhich({ error }: { error?: string }) {
  return (
    <RadioGroup legend="Which record do we keep?" required error={error}>
      <CardSelectable>
        <Radio value="10233419K" label="Keep 10233419K" description="Opened in 2019, 84 months of contributions." />
      </CardSelectable>
      <CardSelectable>
        <Radio value="10577102F" label="Keep 10577102F" description="Opened in 2024, 19 months of contributions." />
      </CardSelectable>
    </RadioGroup>
  );
}
```

### The footer with the count

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function DecideFooter({ differ, total }: { differ: number; total: number }) {
  return (
    <ActionFooter position="sticky" start={<p id="compare-count" role="status" className="m-0 text-caption-medium text-secondary">{`${differ} of ${total} details differ`}</p>}>
      <Button type="button" variant="outline">Not the same person</Button>
      <Button type="submit" aria-describedby="compare-count">Merge records</Button>
    </ActionFooter>
  );
}
```

### The merge asks first

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function ConfirmMerge({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="md">
        <ModalHeader icon="profile-2user">
          <ModalTitle>Merge into 10233419K?</ModalTitle>
          <ModalDescription>Contributions, claims and documents move to 10233419K. The other record closes. This cannot be undone.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button type="button" variant="outline">Cancel</Button>
          </ModalClose>
          <Button>Merge records</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

## Bad examples, with the fix

### Two Buttons for the choice, and differences in red text

```tsx bad raw-element
export function Wrong() {
  return (
    <div>
      <p className="text-error">Niyonsaba Jean-Paul</p>
      <button>Keep A</button>
      <button>Keep B</button>
    </div>
  );
}
```

Fix: a Badge Same or Differs on each row, and a RadioGroup of CardSelectable options with one decision Button (`pattern/reconcile-colour-only`, `pattern/reconcile-choice-buttons`).

### Merged automatically on a match (review only)

```tsx bad
import { Toast } from "@/components/ui/toast";

export function AutoMerged() {
  return <Toast variant="success" title="Duplicate found and merged" />;
}
```

Fix: the system finds the possible match; the officer compares, chooses and confirms in a Modal, and the decision is recorded (`pattern/reconcile-auto-decide`, `pattern/reconcile-silent-merge`).
