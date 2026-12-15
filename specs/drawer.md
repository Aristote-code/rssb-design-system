# Drawer: rules for agents

A panel that slides in from the end edge over the page, for the details of a record, the filters of a list or a short form while the page behind stays in view. From 640 wide it floats 12 inside the screen edges with every corner rounded; on a phone it is a bottom sheet with a drag handle. It is a modal dialog (WAI-ARIA APG Dialog) with the same behaviour as Modal. Facts (props, values, tokens) of DrawerContent and every part are in [drawer.spec.json](drawer.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/drawer.tsx` to `components/ui/drawer.tsx` unchanged (it needs `@radix-ui/react-dialog`, the Button and the Icon), then:

```tsx
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerDetail,
  DrawerDetails,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

export function ClaimDrawer() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="receipt-text">View claim</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="receipt-text">
          <DrawerTitle>Claim CLM-2026-0142</DrawerTitle>
          <DrawerDescription>Check the claim before you decide on its page.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDetails>
            <DrawerDetail icon="user" label="Member">Uwase Diane</DrawerDetail>
            <DrawerDetail icon="money" label="Amount">86,500 RWF</DrawerDetail>
            <DrawerDetail icon="status-info" label="Status">
              <Badge variant="warning">In review</Badge>
            </DrawerDetail>
          </DrawerDetails>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Close</Button>
          </DrawerClose>
          <Button asChild>
            <a href="/claims/CLM-2026-0142">Open claim</a>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

## Parts

| Part | What it is | Props |
|---|---|---|
| Drawer | The root; holds the open state | open, defaultOpen, onOpenChange |
| DrawerTrigger | Wraps the RSSB Button that opens it; adds aria-haspopup, aria-expanded, aria-controls; adds no element | children: one Button |
| DrawerContent | The panel on the bg-scrim layer (z-overlay), with the close button | `size`, `side`, `dismissible`, `hideClose`, `closeLabel`, `onEscapeKeyDown`, `onOpenAutoFocus` (spec) |
| DrawerHeader | Icon, title and description, over a line | `icon`, `iconTone`, children |
| DrawerTitle | The h2 that names the drawer (highlight-medium) | children |
| DrawerDescription | One line under the title (caption-regular, text-secondary) | children |
| DrawerBody | The content; takes the height left and scrolls between the header and footer lines | children |
| DrawerDetails | The record's facts, a `<dl>` of DrawerDetail rows | children |
| DrawerDetail | One row: icon, label, value; `block` for a long text under its label | `label`, `icon`, `block`, children |
| DrawerSection | A titled group of a filters drawer: heading over a line, then its controls | `title`, `action`, children |
| DrawerFooter | Actions pinned to the bottom under a line | `layout`, children: Buttons |
| DrawerClose | Wraps a footer Button that closes without acting | children: one Button |

Sizes, from 640 wide: `sm` 400 (notifications, settings, a one-column form), `md` 480 (the default: details, filters, a short form), `lg` 560 (long values, an Avatar list). Below 640 every size is the same bottom sheet: the width of the screen, rounded at the top, as tall as its content and at most the screen minus 64; the handle or the header can be dragged down to close it. `side="start"` is for the app's navigation only (SideNavigation draws it).

## Rules

1. **Drawer or Modal.** A drawer shows the details of a record, the filters of a list or a short form while the page stays in view: a claim from a table row, an employee, claim filters. A decision that needs full attention (a confirmation, a one-field task) is a Modal; a long or multi-step task is a page; the app's sections are the SideNavigation.
2. **Every drawer has an icon, a title and a description.** `icon` on DrawerHeader names the kind of record or task (`receipt-text` for a claim, `filter` for filters, `user-edit` for a form); the title names the record or the task ("Claim CLM-2026-0142", "Filter claims"); the description says in one line what the drawer is for. The icon is decorative. Use `iconTone="warning"` or `"error"` only for a caution or a destructive task, as in Modal.
3. **Details are DrawerDetail rows.** Icon, label and value line up in two columns; a status is a Badge value, a person is an extra-small decorative Avatar beside the name. A message or a note is a `block` row: the label, then the text between lines. Do not hand-build label and value markup.
4. **Filters are DrawerSection groups.** A Switch row at the top, then a section per filter: selectable Tags for presets and statuses, From and To DatePickers (the calendar opens inside the drawer), Checkboxes for people with "View all" as the section `action`, a Select for a long list. Mark no field "(Optional)": every filter is (`hideNecessity`). The footer is Clear all then Apply in `layout="fill"`, and Apply says how many filters are on ("Apply (3)").
5. **Footer.** Reading order: the safe action first, the primary last at the end edge. One primary action. `layout="end"` (default) for detail and form drawers, `layout="fill"` for two equal actions such as Clear all and Apply. On a phone the buttons share the width. Leave the footer out when there is nothing to do.
6. **Forms.** Wrap header, body and footer in a `<form className="contents">` so Enter submits. A drawer with fields ignores scrim clicks; errors go under their fields; it closes once the record is saved. With changes, check every way of closing in `onOpenChange` (Escape, the close button, dragging the sheet) and ask "Discard your changes?" in place of the form.
7. **Busy.** While saving: the submit Button `loading`, Cancel `disabled`, `dismissible={false}` (Escape, scrim, dragging and Close all stop).
8. **Stack one confirmation at most.** Confirming the drawer's own action (resend a message, approve one document's correction) is a small centred Modal with `role="alertdialog"` over the drawer, which stays in view behind the scrim; render the Modal beside the Drawer, not inside DrawerContent, and focus returns to the drawer's button when it closes. Nothing else stacks: no second drawer, no modal over that modal, and "Discard your changes?" replaces the form inside the drawer (rule 6). A case's final decision is still a Modal opened from the page (rule 10).
9. **One drawer for a table.** Control it with `open` and `onOpenChange` and fill it with the chosen row; the record's name or reference in the row's primary cell is the link that opens it (the table has no actions column). Focus goes back to that link on close.
10. **Review surfaces.** Each document of a case is reviewed in a Drawer, so the case stays in view; the final Approve, Reject or Request changes decision is a Modal opened from the page, never from the drawer (rule 8).
11. **Never restyle or reposition.** `className` is for layout only; width comes from `size`, and side, colours, padding, radius and the bottom sheet come from the component. Translate the close button's name with `closeLabel`.

## Good examples

### Claim details for an officer

```tsx
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";

export function ClaimDetail() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="receipt-text">View claim</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="receipt-text">
          <DrawerTitle>Claim CLM-2026-0142</DrawerTitle>
          <DrawerDescription>Check the claim before you decide on its page.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDetails>
            <DrawerDetail icon="user" label="Member">Uwase Diane</DrawerDetail>
            <DrawerDetail icon="money" label="Amount">86,500 RWF</DrawerDetail>
            <DrawerDetail icon="status-info" label="Status">
              <Badge variant="warning">In review</Badge>
            </DrawerDetail>
            <DrawerDetail icon="profile-circle" label="Assigned to">
              <Avatar size="xs" name="Niyonzima Patrick" decorative />
              Niyonzima Patrick
            </DrawerDetail>
            <DrawerDetail icon="message-text" label="Message" block>
              Treatment at King Faisal Hospital on 28 October after a fall at work.
            </DrawerDetail>
          </DrawerDetails>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Close</Button>
          </DrawerClose>
          <Button asChild>
            <a href="/claims/CLM-2026-0142">Open claim</a>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

### Review one document of a case

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function ReviewDocument({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent size="lg">
        <form className="contents" onSubmit={(e) => e.preventDefault()}>
          <DrawerHeader icon="document-text">
            <DrawerTitle>Medical certificate</DrawerTitle>
            <DrawerDescription>King Faisal Hospital, 30 October 2026. The case stays open behind this panel.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <RadioGroup legend="Is this document acceptable?" required>
              <Radio value="accept" label="Accept" />
              <Radio value="change" label="Ask for a new copy" />
            </RadioGroup>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
            <Button type="submit">Save review</Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
```

### Filters for a list

```tsx
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerSection, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Switch } from "@/components/ui/switch";
import { Tag, TagGroup } from "@/components/ui/tag";

export function ClaimFilters({ count, onClear, onApply }: { count: number; onClear: () => void; onApply: () => void }) {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="filter">Filters</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="filter">
          <DrawerTitle>Filter claims</DrawerTitle>
          <DrawerDescription>Choose which claims the list shows.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div className="flex flex-col gap-32">
            <Switch label="Show closed claims" labelPosition="start" />
            <DrawerSection title="Submitted">
              <DatePicker label="From" hideNecessity />
              <DatePicker label="To" hideNecessity />
            </DrawerSection>
            <DrawerSection title="Status">
              <TagGroup label="Status">
                <Tag defaultSelected>In review</Tag>
                <Tag>Approved</Tag>
                <Tag>Paid</Tag>
              </TagGroup>
            </DrawerSection>
          </div>
        </DrawerBody>
        <DrawerFooter layout="fill">
          <Button variant="outline" onClick={onClear}>Clear all</Button>
          <Button onClick={onApply}>{`Apply (${count})`}</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

### Add a dependant (form)

```tsx
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";

export function AddDependant({ error, onSubmit }: { error?: string; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button leadingIcon="user-add">Add dependant</Button>
      </DrawerTrigger>
      <DrawerContent>
        <form noValidate onSubmit={onSubmit} className="contents">
          <DrawerHeader icon="user-add">
            <DrawerTitle>Add dependant</DrawerTitle>
            <DrawerDescription>Cover your spouse or child on your medical scheme.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <Input label="Full name" name="fullName" required error={error} />
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose>
              <Button type="button" variant="outline">Cancel</Button>
            </DrawerClose>
            <Button type="submit">Add dependant</Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
```

### Notifications in a small drawer, no close button needed

```tsx
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Switch } from "@/components/ui/switch";

export function NotificationSettings() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="setting-2">Notification settings</Button>
      </DrawerTrigger>
      <DrawerContent size="sm" hideClose>
        <DrawerHeader icon="setting-2">
          <DrawerTitle>Notification settings</DrawerTitle>
          <DrawerDescription>Changes are saved as you make them.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <Switch label="SMS payment reminders" labelPosition="start" defaultChecked />
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button>Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

### One drawer for the rows of a table

```tsx
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

type Employee = { id: string; name: string; role: string; salary: string };

export function EmployeeDrawer({ employee, onClose }: { employee: Employee | null; onClose: () => void }) {
  return (
    <Drawer open={employee !== null} onOpenChange={(open) => !open && onClose()}>
      {employee && (
        <DrawerContent>
          <DrawerHeader icon="user-square">
            <DrawerTitle>{employee.name}</DrawerTitle>
            <DrawerDescription>{employee.role} at Kigali Heights Ltd.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <DrawerDetails>
              <DrawerDetail icon="personalcard" label="Member ID">{employee.id}</DrawerDetail>
              <DrawerDetail icon="money" label="Gross salary">{employee.salary}</DrawerDetail>
            </DrawerDetails>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose>
              <Button variant="outline">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      )}
    </Drawer>
  );
}
```

### Saving the contact person (busy)

```tsx
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";

export function ContactPerson({ open, onOpenChange, busy }: { open: boolean; onOpenChange: (o: boolean) => void; busy: boolean }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent dismissible={!busy}>
        <DrawerHeader icon="building">
          <DrawerTitle>Contact person</DrawerTitle>
          <DrawerDescription>Who RSSB contacts about Kigali Heights Ltd.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <Input label="Email address" name="email" type="email" required disabled={busy} />
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline" disabled={busy}>Cancel</Button>
          </DrawerClose>
          <Button type="submit" loading={busy}>Save contact person</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

## Bad examples, with the fix

### A drawer from the left, made wider by hand

```tsx bad unknown-value arbitrary-length
import { DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

export function Claims() {
  return (
    <DrawerContent side="left" className="max-w-[720px]">
      <DrawerHeader icon="receipt-text">
        <DrawerTitle>Claims</DrawerTitle>
      </DrawerHeader>
    </DrawerContent>
  );
}
```

Fix: the drawer comes from the end edge (`side="start"` is the navigation's), and its width is `size`: `sm`, `md` or `lg` (560 at most). A wide table is a page.

### A size the drawer does not have

```tsx bad unknown-value
import { DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

export function Statement() {
  return (
    <DrawerContent size="xl">
      <DrawerHeader icon="document-text">
        <DrawerTitle>Statement</DrawerTitle>
      </DrawerHeader>
    </DrawerContent>
  );
}
```

Fix: `size="lg"` (560) is the widest drawer. Content that does not fit belongs on a page.

### Footer actions in a hand-made layout

```tsx bad unknown-prop
import { Button } from "@/components/ui/button";
import { DrawerFooter } from "@/components/ui/drawer";

export function FilterActions() {
  return (
    <DrawerFooter justify="between">
      <Button variant="outline">Clear all</Button>
      <Button>Apply</Button>
    </DrawerFooter>
  );
}
```

Fix: `layout="fill"` gives Clear all and Apply equal halves; the default `layout="end"` lines the buttons up at the end edge.

### A confirmation modal opened on top of the drawer

```tsx bad
import { Button } from "@/components/ui/button";
import { DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalTrigger } from "@/components/ui/modal";

export function EditAddress() {
  return (
    <DrawerContent>
      <DrawerHeader icon="location">
        <DrawerTitle>Home address</DrawerTitle>
      </DrawerHeader>
      <DrawerFooter>
        <Modal>
          <ModalTrigger>
            <Button variant="outline">Cancel</Button>
          </ModalTrigger>
          <ModalContent role="alertdialog">
            <ModalHeader>
              <ModalTitle>Discard your changes?</ModalTitle>
            </ModalHeader>
          </ModalContent>
        </Modal>
      </DrawerFooter>
    </DrawerContent>
  );
}
```

Fix (`global/stacked-overlays` catches a Modal written inside DrawerContent): "Discard your changes?" is part of the drawer's own form, so it replaces the form inside the same drawer, from `onOpenChange` of a controlled drawer. Only a confirmation of the drawer's action opens as an alertdialog Modal, rendered beside the Drawer (rule 8).

### Details built by hand, with no icon or description in the header

```tsx bad
import { DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

export function Payment() {
  return (
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Contribution payment</DrawerTitle>
      </DrawerHeader>
      <DrawerBody>
        <dl className="m-0 flex flex-col gap-16">
          <dt className="text-caption-medium text-secondary">Amount</dt>
          <dd className="m-0 text-content-regular text-primary">45,000 RWF</dd>
        </dl>
      </DrawerBody>
    </DrawerContent>
  );
}
```

Fix (review only): give DrawerHeader an `icon` and a DrawerDescription, and use `DrawerDetails` with `DrawerDetail icon="money" label="Amount"` so every row lines up.
