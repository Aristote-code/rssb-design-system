# Action footer: rules for agents

The row of buttons that ends a form or a page: the safe action, then the main one, with an optional quiet action or status at the start. Inline under the last field, or sticky at the bottom of a long form; it stacks on phones with the main action on top. Facts (props, values, tokens) are in [action-footer.spec.json](action-footer.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/action-footer.tsx` to `components/ui/action-footer.tsx` unchanged (it needs the RSSB Button, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function ClaimFormFooter() {
  return (
    <ActionFooter>
      <Button variant="outline">Cancel</Button>
      <Button type="submit">Submit claim</Button>
    </ActionFooter>
  );
}
```

## Rules

1. **Ends a form or a page** on a screen or in a panel. A Modal ends with `ModalFooter`, a Drawer with `DrawerFooter`: they lay out the same buttons.
2. **The safe action first, the main action last:** an outline Button (Cancel, Back, Keep employee), then one primary Button (Submit claim, Save changes) or a destructive Button for a removal. One primary at most. Keep that order in the code: Tab reaches the safe action first, and below 640 the main action is drawn on top.
3. **`position="sticky"`** when the form is longer than the screen or sits in a panel that scrolls, so the main action stays in reach. Give the scrolling container `scroll-padding-bottom` the footer's height (`scroll-pb-*`) so a focused field is never hidden under it.
4. **`start`** holds one quiet action (a tertiary Button: Save draft) or a short status ("Saved at 10:42", the total due). A status that changes is `role="status"`.
5. **`align="between"`** for a step of a wizard: Back at the start, Continue at the end, and nothing else. No `start` with it: a wizard's Save and exit is the FormWizard's own Save and exit, in its header.
6. **Never icon-only Buttons** in a footer, and never more than three Buttons in all.
7. **Never restyle.** `className` is for layout only.

## Good examples

### Under a short form

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function BankAccountForm() {
  return (
    <form className="flex flex-col gap-24">
      <Input label="Account number" name="account" inputMode="numeric" required />
      <ActionFooter>
        <Button variant="outline">Cancel</Button>
        <Button type="submit">Save bank account</Button>
      </ActionFooter>
    </form>
  );
}
```

### Sticky under a long declaration

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function DeclarationFooter() {
  return (
    <ActionFooter position="sticky" start={<span className="text-caption-bold text-primary">Total due: RWF 176,700</span>}>
      <Button variant="outline">Save draft</Button>
      <Button type="submit">Submit declaration</Button>
    </ActionFooter>
  );
}
```

### With Save draft

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function ClaimFooter() {
  return (
    <ActionFooter start={<Button variant="tertiary" leadingIcon="save-2">Save draft</Button>}>
      <Button variant="outline">Cancel</Button>
      <Button type="submit">Submit claim</Button>
    </ActionFooter>
  );
}
```

### A step of a wizard

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function StepFooter() {
  return (
    <ActionFooter align="between">
      <Button variant="outline" leadingIcon="arrow-left">
        Back
      </Button>
      <Button trailingIcon="arrow-right">Continue</Button>
    </ActionFooter>
  );
}
```

### A removal

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function RemoveFooter() {
  return (
    <ActionFooter>
      <Button variant="outline">Keep employee</Button>
      <Button variant="destructive" leadingIcon="user-remove">
        Remove employee
      </Button>
    </ActionFooter>
  );
}
```

### A saved status

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function PublishFooter() {
  return (
    <ActionFooter start={<span role="status">Saved at 10:42</span>}>
      <Button variant="outline">Discard changes</Button>
      <Button>Publish</Button>
    </ActionFooter>
  );
}
```

## Bad examples, with the fix

### A position that does not exist

```tsx bad unknown-value
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <ActionFooter position="fixed">
      <Button>Submit claim</Button>
    </ActionFooter>
  );
}
```

Fix: `position="sticky"`: it stays at the bottom of the scrolling container without covering the page's own footer.

### A sticky prop

```tsx bad unknown-prop
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <ActionFooter sticky>
      <Button>Save changes</Button>
    </ActionFooter>
  );
}
```

Fix: `<ActionFooter position="sticky">`.

### Padding and colour of its own

```tsx bad colour-literal
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <ActionFooter className="bg-[#f8fafc]">
      <Button>Save changes</Button>
    </ActionFooter>
  );
}
```

Fix: no fill in `className`; the sticky footer draws bg-surface, the inline one has none.

### The main action first (review only)

```tsx bad
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <ActionFooter>
      <Button type="submit">Submit claim</Button>
      <Button variant="outline">Cancel</Button>
    </ActionFooter>
  );
}
```

Fix: the safe action first, the main one last: `<Button variant="outline">Cancel</Button>` then `<Button type="submit">Submit claim</Button>`.
