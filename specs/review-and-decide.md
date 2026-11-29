# Review and decide: rules for agents

A pattern, not a component: an officer checks a case and decides on it (maker-checker approval, a benefit decision, document review). It uses layout **L4 Review and decide** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [Alert](alert.md), [SectionNav](section-nav.md), [Table](table.md) (what changed), [DescriptionList](description-list.md), [DocumentItem](document-item.md), a [Drawer](drawer.md) per document with [DocumentViewer](document-viewer.md) and [Radio](radio.md), a [Timeline](timeline.md) decision log, a sticky [ActionFooter](action-footer.md) and the decision [Modal](modal.md). Live page: `/components/review-and-decide`.

**The decisions this page settles:** each document is reviewed in a Drawer (the case stays in view); the final decision is a Modal opened from the page, never from the Drawer; Approve is the one work-gated action and is disabled only with its reason beside it (DESIGN.md, Forms); the checker sees what the maker changed first; every decision is recorded in the Timeline.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't review a document in a Modal or on a new page: each document opens in a Drawer (size lg), so the case stays in view. | lint | `pattern/review-document-in-modal` |
| Don't put Approve, Reject or Request changes in a Drawer: the Drawer saves the review of one document; the decision is a Modal opened from the page's footer. | lint | `pattern/review-decide-in-drawer` |
| Don't disable Approve without its reason beside it: the footer's `start` says "2 of 3 documents reviewed" in a status region, and Approve points to it with `aria-describedby`. | lint | `pattern/review-gate-without-reason` |
| Don't disable anything else to steer the officer: Approve is the one work-gated action; Request changes and Reject always work. | review | `pattern/review-gate-other-buttons` |
| Don't open a Modal on top of the Drawer, or a second Drawer: close the Drawer first; a second step replaces the Modal's content. | render | `pattern/review-stacked-overlays` |
| Don't reject or send back without a reason: the Modal asks for one (a Select of reasons and a note), and the person is told it. | review | `pattern/review-reject-without-reason` |
| Don't make the checker hunt for the maker's changes: show what changed first, before and after, and who changed it. | review | `pattern/review-no-what-changed` |
| Don't decide without recording it: every decision goes in the Timeline decision log with who, when, the decision and the note. | review | `pattern/review-no-decision-log` |
| Don't let the officer who prepared a case approve it: show why the decision is someone else's, instead of a disabled or missing button with no word. | review | `pattern/review-maker-approves` |
| Don't let the checker edit the case on the review page: it is read-only; corrections go back to the maker with Request changes. | review | `pattern/review-editable-case` |
| Don't let the decision scroll out of reach on a long case: the ActionFooter is `position="sticky"`. | render | `pattern/review-footer-not-sticky` |
| Don't make Reject a red Button in the footer: it is outline there; only the Modal's confirm Button is `destructive-confirm`. | lint | `pattern/review-red-reject` |
| Don't update the reviewed count silently: it is `role="status"`, so the change is announced. | lint | `pattern/review-count-not-live` |

## Do's

- Order the page as the officer works: what changed, the case, the documents, the decision log, then the decision.
- Name documents as they were uploaded, and say who sent them and when in the Drawer's description.
- Say in the decision Modal what happens next for the member (an SMS, the first payment date).
- Keep the footer to Request changes and Approve; Reject sits in a menu or in the Request changes Modal when the product needs it.
- After the decision, show the new status in the header and the entry in the decision log.

## Drawer or modal

| Overlay | Job | Footer |
|---|---|---|
| Drawer (lg) | Review one document: the DocumentViewer and a RadioGroup (Accept, Ask for a new copy); the case stays in view beside it. | Cancel, Save review. |
| Modal (md) | The final decision on the case, opened from the sticky footer once the documents are reviewed: Approve, Reject or Request changes, with a note or a reason. | Cancel, then the decision's verb (Approve claim). |

## Anatomy

1. **PageHeader** (record header): the way back to the queue, the case icon, the case name, one status Badge with its icon, the case number and the member as meta.
2. **Alert** (info): who prepared the case and when, and what to do.
3. **SectionNav** (vertical rail): What changed, Case summary, Documents (count still to review), Decision log.
4. **What changed**: a Table of the maker's changes (field, before, after).
5. **Case summary**: a DescriptionList, read-only.
6. **Documents**: DocumentItems with status to-review, reviewed or rejected (with its note); Review opens the Drawer.
7. **Drawer** (one document): the file name and who sent it, DocumentViewer, RadioGroup, Cancel and Save review.
8. **Decision log**: a Timeline of every step and decision, newest first.
9. **ActionFooter** (sticky): the reviewed count in `start`; Request changes (outline), Approve (primary, work-gated).
10. **Modal** (the decision): the question with the case number, what happens next, a note or a reason, Cancel and the verb.

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton of the header and the first section; the footer's Buttons wait for the case. |
| Empty | No documents yet: an EmptyState with NoDocumentsIllustration and Request documents; Approve stays disabled with the reason. |
| No results | Not on this page: a review has no search. An empty queue after the last decision is the [List page](list-page.md)'s empty state. |
| Error | The decision did not save: the Modal stays open with an Alert error (assertive) and the note kept. |
| Permission denied | The maker's own case: an Alert says another officer must approve it; the footer offers only the way back. |
| Locked | Another officer has the case open: an Alert warning with who and since when; read-only until they close it. |
| Waiting | The maker's view after sending: an EmptyState with AwaitingReviewIllustration saying who decides and how they will hear. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The SectionNav is a sticky rail beside the sections; the Drawer opens at size lg beside the case. |
| 640 to 1023 | The SectionNav becomes a row above the sections; the Drawer covers most of the screen; the footer stays sticky. |
| Below 640 | The footer stacks its Buttons full width, the main one on top, with the count above them; the Drawer is a bottom sheet; the Modal fills the width. |

## Writing

- The count says the work left in words: "2 of 3 documents reviewed".
- The decision Modal asks with the verb and the case ("Approve claim OH-2026-0412?"); its button repeats the verb ("Approve claim").
- Decision log entries are past tense with the person: "Approved by Mugisha Patrick".
- Reasons for a rejection are the member's words, not codes.
- Kinyarwanda and French Buttons run longer: the footer wraps and stacks; never shorten a verb to fit.

## Accessibility

- The reviewed count is a status region; the disabled Approve points to it with `aria-describedby`, so its reason is read.
- The Drawer and the Modal trap focus and return it to the Button that opened them.
- Each document's Review Button is named for its file.
- The decision Modal opens on its first field; the error Alert is assertive.
- Status in the header and on the documents is a word with an icon, never colour alone.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "page to approve an invalidity case" | Review and decide: record header, SectionNav, case summary, documents in Drawers, sticky footer with work-gated Approve, decision Modal. |
| "maker-checker review" | The same with What changed first and the Timeline decision log; the maker's own case shows who must decide. |
| "review each uploaded document" | Documents section with DocumentItems; each opens a Drawer with the DocumentViewer and Accept or Ask for a new copy. |
| "approve or reject a benefit claim" | Review and decide; Reject asks for a reason in the Modal (destructive-confirm). |
| "check an occupational injury claim" | Review and decide with the accident report, medical certificate and payslips as documents. |
| "second approval for a payment" | Maker-checker review with the payment's changes in What changed and the decision log. |

## Good examples

### The footer with the work-gated Approve

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function DecisionFooter({ reviewed, total, onApprove }: { reviewed: number; total: number; onApprove: () => void }) {
  return (
    <ActionFooter position="sticky" start={<p id="review-count" role="status" className="m-0 text-caption-medium text-secondary">{`${reviewed} of ${total} documents reviewed`}</p>}>
      <Button variant="outline">Request changes</Button>
      <Button disabled={reviewed < total} aria-describedby="review-count" onClick={onApprove}>
        Approve
      </Button>
    </ActionFooter>
  );
}
```

### One document in a Drawer

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { DocumentViewer, type DocumentViewerPage } from "@/components/ui/document-viewer";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function ReviewDocument({ open, onOpenChange, pages }: { open: boolean; onOpenChange: (open: boolean) => void; pages: DocumentViewerPage[] }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent size="lg">
        <form className="contents" onSubmit={(e) => e.preventDefault()}>
          <DrawerHeader icon="document-text">
            <DrawerTitle>medical-certificate.pdf</DrawerTitle>
            <DrawerDescription>CHUK, 30 October 2026. The case stays open behind this panel.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <DocumentViewer label="Medical certificate" pages={pages} thumbnails={false} />
            <RadioGroup legend="Is this document acceptable?" required>
              <Radio value="accepted" label="Accept" />
              <Radio value="new-copy" label="Ask for a new copy" />
            </RadioGroup>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose>
              <Button type="button" variant="outline">Cancel</Button>
            </DrawerClose>
            <Button type="submit">Save review</Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
```

### The decision Modal

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";

export function ApproveClaim({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="md">
        <ModalHeader icon="tick-circle" iconTone="success">
          <ModalTitle>Approve claim OH-2026-0412?</ModalTitle>
          <ModalDescription>Niyonsaba Jean Paul gets an SMS. The first payment goes out on 5 December.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Textarea label="Note for the decision log" rows={3} characterLimit={500} />
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button type="button" variant="outline">Cancel</Button>
          </ModalClose>
          <Button type="submit">Approve claim</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### What changed and the decision log

```tsx
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function MakerChanges() {
  return (
    <>
      <Table>
        <TableCaption visuallyHidden>Changes the maker made to the case</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Field</TableHead>
            <TableHead align="end">Before (RWF)</TableHead>
            <TableHead align="end">After (RWF)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell primary>Monthly salary</TableCell>
            <TableCell align="end">650,000</TableCell>
            <TableCell align="end">720,000</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Timeline size="sm" aria-label="Decision log">
        <TimelineItem status="complete" title="Sent for approval by Ingabire Diane" time="26 Nov 2026" dateTime="2026-11-26" />
      </Timeline>
    </>
  );
}
```

## Bad examples, with the fix

### Approve inside the document Drawer, disabled with no reason

```tsx bad unknown-value
import { Button } from "@/components/ui/button";
import { DrawerContent, DrawerFooter } from "@/components/ui/drawer";

export function ReviewDrawer() {
  return (
    <DrawerContent size="xl">
      <DrawerFooter>
        <Button variant="destructive">Reject</Button>
        <Button disabled>Approve</Button>
      </DrawerFooter>
    </DrawerContent>
  );
}
```

Fix: the Drawer (size lg) only saves the document's review; the decision moves to the page's sticky footer, Approve points to the visible count, and Reject confirms in a Modal (`pattern/review-decide-in-drawer`, `pattern/review-gate-without-reason`, `pattern/review-red-reject`).

### A modal on top of the drawer (review only)

```tsx bad
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Modal, ModalContent } from "@/components/ui/modal";

export function Stacked() {
  return (
    <Drawer open>
      <DrawerContent>
        <Modal open>
          <ModalContent />
        </Modal>
      </DrawerContent>
    </Drawer>
  );
}
```

Fix: close the Drawer first, then open the decision Modal from the page (`pattern/review-stacked-overlays`).
