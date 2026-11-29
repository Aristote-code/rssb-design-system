# Payment flow: rules for agents

A pattern, not a component: someone pays RSSB with mobile money or a bank (an employer's contributions, a penalty, an Ejo Heza saving): review, wait for the phone, get the receipt. It uses layout **L5 Form or wizard** ([Page layouts](../docs/app/components/page-layouts/page.tsx)), on one page, inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [SummaryTotal](summary-total.md), a [RadioGroup](radio.md) of [CardSelectable](card.md) methods with [PhoneInput](phone-input.md), [AmountInput](amount-input.md) when the person chooses the amount, an [ActionFooter](action-footer.md), the waiting [Modal](modal.md) with a [Spinner](spinner.md), and the [Confirmation](confirmation.md) as the receipt. Live page: `/components/payment-flow`.

**The decisions this page settles:** the breakdown and the total come before the method; Pay repeats the amount; waiting on the phone is a Modal that cannot be closed by accident and says what to do; a failure says first whether money was taken; the receipt is a Confirmation, not a Toast; one page, never a Stepper.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't take an amount in a number Input or a phone number in a plain Input: AmountInput and PhoneInput (they format, keep the country code and never block typing). | lint | `pattern/payment-number-input` |
| Don't label the button "Pay", "Submit" or "Continue": it repeats the amount ("Pay RWF 2,184,000"). | lint | `pattern/payment-vague-button` |
| Don't show only a total: the SummaryTotal lists what makes it up (each scheme, the penalty) before the person pays. | review | `pattern/payment-no-breakdown` |
| Don't let the waiting Modal close on a click outside or Escape: `dismissible={false}`, with Cancel payment as the only way out. | lint | `pattern/payment-closable-wait` |
| Don't leave the person staring at a spinner: say where the request went, what to do on the phone and how to find it if it did not arrive. | review | `pattern/payment-silent-wait` |
| Don't end with a Toast: the receipt is a Confirmation with the amount as the title, the reference, the date and Download receipt. | review | `pattern/payment-toast-receipt` |
| Don't let Pay be pressed twice: once the request is sent the page waits in the Modal, and coming back shows the payment, not the form again. | render | `pattern/payment-double-pay` |
| Don't hide how to pay in a Select: two or three CardSelectable options with an icon and what each means (approve on your phone, takes 2 working days). | review | `pattern/payment-method-select` |
| Don't report a failure without saying whether money was taken: "No money was taken", then why and Try again. | review | `pattern/payment-blame-error` |
| Don't make Cancel payment red: it is outline; nothing is destroyed by not paying. | lint | `pattern/payment-red-cancel` |
| Don't write amounts as "2184000" or "2.184.000 Frw": "RWF 2,184,000" in English, the separators of the language elsewhere. | review | `pattern/payment-amount-format` |
| Don't split a payment into a Stepper of steps: the bill, the method and Pay fit on one page; the waiting and the receipt follow on their own. | review | `pattern/payment-wizard` |

## Do's

- Say what the payment is for and by when, in the header.
- Fill in the number the person used last time; let them change it.
- Show the bank transfer reference on its own line, with how long it takes to show.
- Keep the receipt in Payments and send it by SMS; say so on the Confirmation.
- Explain a penalty in the breakdown in plain words: "Late payment, 2 months".

## Anatomy

1. **PageHeader**: Back to Payments (or Home), the title with the verb and the period (Pay November contributions), the due date.
2. **SummaryTotal**: What makes up the amount, line by line, and the total. On a wide screen beside the form, on a phone after the fields.
3. **RadioGroup of CardSelectable**: How to pay: Mobile money (icon wallet-money) with PhoneInput as its reveal, Bank transfer (icon bank).
4. **AmountInput (when the person chooses)**: Ejo Heza savings, a partial payment: with min and the currency in the label.
5. **ActionFooter**: Cancel (outline) and Pay with the amount (primary); sticky on a phone.
6. **Modal (waiting on the phone)**: size sm, not dismissible: where the request went, a Spinner with words, how to find the request, Cancel payment.
7. **Confirmation (the receipt)**: The amount paid as the title, who paid what and when, the reference, Download receipt and the way back.

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton of the bill; Pay waits for the amount. |
| Empty | Nothing to pay: an EmptyState with NoPaymentsDueIllustration and when the next amount is due. |
| No results | Not on this page: a payment has no search. A search in Payments is the List page's no-results state. |
| Waiting | The Modal on top of the page while the phone answers (in the example above, press Pay). |
| Error | The phone declined or did not answer: an assertive Alert in the Modal, that no money was taken, and Try again. |
| Permission denied | Someone who may not pay for the account: an EmptyState with NoAccessIllustration naming who can, and the invoice to send them. |
| Bank transfer | Not paid yet: an Alert with the reference to use, the account and when it shows. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The form and the SummaryTotal side by side; the footer under the form. |
| 640 to 1023 | The SummaryTotal moves above the form, so the total is read before the method. |
| Below 640 | One column, fields at lg; Pay alone and full width in the sticky footer; the waiting Modal fills the width. |

## Writing

- The button says the amount: "Pay RWF 2,184,000".
- The waiting Modal's title is what to do: "Approve the payment on your phone".
- The receipt's title is the result with the amount: "RWF 2,184,000 paid".
- Failures say first whether money was taken: "No money was taken."
- Kinyarwanda and French put the currency and the separators their way; the Pay button wraps, never truncates.

## Accessibility

- The method is one RadioGroup with a legend; the phone number's error is linked and read on submit.
- The waiting Modal traps focus on Cancel payment; the Spinner's words are read once.
- The receipt's title takes focus when it replaces the page.
- The SummaryTotal is a list of terms and values with the total last, read in order.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "pay contributions or a penalty" | Payment flow: PageHeader, SummaryTotal, method cards with PhoneInput, Pay with the amount, waiting Modal, Confirmation receipt. |
| "Ejo Heza balance and top-up" | Dashboard for the balance, then Payment flow with AmountInput for the top-up. |
| "mobile money checkout" | Payment flow: the waiting Modal (not dismissible) with what to do on the phone. |
| "pay an invoice by bank transfer" | Payment flow with Bank transfer chosen: the reference Alert, then the payment shows when it arrives. |
| "receipt after paying" | The Confirmation of the Payment flow, with Download receipt; a printable receipt is the Print document pattern. |

## Good examples

### The method, with the phone number as a follow-up

```tsx
import { CardSelectable } from "@/components/ui/card";
import { PhoneInput } from "@/components/ui/phone-input";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function PayWith() {
  return (
    <RadioGroup legend="How do you want to pay?" required defaultValue="momo">
      <CardSelectable icon="wallet-money">
        <Radio value="momo" label="Mobile money" description="MTN MoMo or Airtel Money. You approve it on your phone." reveal={<PhoneInput label="Mobile money number" required />} />
      </CardSelectable>
      <CardSelectable icon="bank">
        <Radio value="bank" label="Bank transfer" description="Takes up to 2 working days." />
      </CardSelectable>
    </RadioGroup>
  );
}
```

### The bill and Pay with the amount

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { SummaryTotal } from "@/components/ui/summary-total";

export function Bill() {
  return (
    <div className="flex flex-col gap-24">
      <SummaryTotal title="November 2026" titleAs="h3" items={[{ label: "Pension (24 employees)", value: "RWF 1,092,000" }, { label: "Medical scheme", value: "RWF 546,000" }]} label="You pay" value="RWF 1,638,000" />
      <ActionFooter>
        <Button type="button" variant="outline">Cancel</Button>
        <Button type="submit">Pay RWF 1,638,000</Button>
      </ActionFooter>
    </div>
  );
}
```

### Waiting on the phone

```tsx
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";

export function Waiting({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="sm" dismissible={false}>
        <ModalHeader icon="wallet-money">
          <ModalTitle>Approve the payment on your phone</ModalTitle>
          <ModalDescription>We sent a request for RWF 1,638,000 to +250 788 301 442.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Spinner label="Waiting for your approval" />
          <Alert variant="info">No request on your phone? Dial *182*7*1# and choose Pending payments.</Alert>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button type="button" variant="outline">Cancel payment</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### The receipt

```tsx
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export function Paid() {
  return (
    <Confirmation
      title="RWF 1,638,000 paid"
      description="Umucyo Builders Ltd paid November 2026 contributions with MTN MoMo on 29 November 2026."
      reference="PAY-2026-11-03318"
      actions={
        <>
          <Button variant="outline" leadingIcon="document-download">Download receipt</Button>
          <Button asChild><a href="/payments">Go to payments</a></Button>
        </>
      }
    />
  );
}
```

## Bad examples, with the fix

### A number input for money and a bare Pay

```tsx bad raw-element
export function Wrong() {
  return (
    <form>
      <input type="number" placeholder="Amount" />
      <button>Pay</button>
    </form>
  );
}
```

Fix: AmountInput with the currency in its label, and Pay with the amount (`pattern/payment-number-input`, `pattern/payment-vague-button`).

### A waiting Modal that closes on a click outside (review only)

```tsx bad
import { Modal, ModalContent, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function Closable() {
  return (
    <Modal open>
      <ModalContent size="sm">
        <ModalHeader>
          <ModalTitle>Please wait…</ModalTitle>
        </ModalHeader>
      </ModalContent>
    </Modal>
  );
}
```

Fix: not dismissible, a title that says what to do on the phone, where the request went and Cancel payment (`pattern/payment-closable-wait`, `pattern/payment-silent-wait`).
