# Radio: rules for agents

One question whose answers exclude each other, all visible at once: "How do you want to receive your pension?" Bank account, MTN Mobile Money, Airtel Money. `RadioGroup` asks the question (a Fieldset with the radiogroup role: legend, "(Optional)" when it is optional, the hint under the legend, the error under the options) and holds the value; each `Radio` is one answer. Facts (props, values, sizes, tokens) are in [radio.spec.json](radio.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/radio.tsx` to `components/ui/radio.tsx` unchanged, beside `field.tsx` (it imports `Fieldset` from it; field.tsx needs `icon.tsx` and `icon-data.ts`), with `docs/lib/cn.ts`, `tokens.css` and the RSSB preset; nothing to install. Then:

```tsx
import { Radio, RadioGroup } from "@/components/ui/radio";

export function Example() {
  return (
    <RadioGroup legend="How do you want to receive your pension?" name="pensionPayment" required>
      <Radio value="bank" label="Bank account" />
      <Radio value="momo" label="Mobile money" />
    </RadioGroup>
  );
}
```

## Rules

1. **Radios, a Select, checkboxes or a switch?** One answer from two options, or from three to seven that people compare: radios. Eight or more scannable options (districts, banks): a Select. Several answers, or one consent box: checkboxes. A setting that applies at once with no Save: a Switch. Yes and No that answer a question are radios, never two Buttons.
2. **Choose nothing for the person in a question.** Leave `value` and `defaultValue` out so the question stays visibly unanswered. `defaultValue` only for a setting with a safe, likely default (the language of letters, the last 12 months of a statement), never for a question with legal weight (marital status, "Are you disabled?"). Offer "I do not know" as the last option when it is a valid answer.
3. **The legend is the question,** drawn as a field label. Sentence case, a question mark when it is one, from the translation files. An optional group's legend ends with "(Optional)"; `required` on the group shows no mark (every radio carries required). The options never show it. Pass a heading element as the legend when the question is the page heading.
4. **Labels are answers.** Short, sentence case, no full stop, parallel in form ("Every month", "Every 3 months", "Once a year"). What tells options apart goes in `description`, not in a longer label. Order them as people expect: by size or time, otherwise alphabetically; "I do not know" and "Another way" last.
5. **Stacked by default.** `orientation="horizontal"` only for exactly two short options such as Yes and No. The component keeps any other group stacked (and any group with a `reveal`), and stacks a horizontal pair below the sm breakpoint.
6. **Errors on the group.** Pass `error` to the RadioGroup, in the words of the question: "Select how you want to receive your pension", "Select yes if you have dependants". Never "Invalid", "Please select" or "This field is required". It shows under the options; the hint stays under the legend, and the group's aria-describedby names the hint, then the error. Validate on submit; clear the error as soon as an option is chosen. On submit, move focus to the first radio (with `ref`), or to the error summary in a form of more than three fields. Never disable the submit Button instead.
7. **Size is set on the group.** `md` (the default) in every form and on every touch screen; `sm` only in dense desktop tools used with a pointer, beside sm controls. Both rows are at least 40 tall and the whole row (circle, label, description) is the target.
8. **A follow-up question goes in `reveal`** on its option: one simple field (a phone number, an account number) shown while that option is chosen. It is hidden, disabled and not sent while another option is chosen. It is its own question: the field shows its own "(Optional)" when it is optional and takes its own error, never the group's. Anything longer is the next page. A radio never submits, navigates or opens a dialog by itself.
9. **Disabled** only for an option that cannot be chosen now, with the reason in its `description`; a whole group (`disabled` on RadioGroup) only to show an answer someone else sets, with who can change it in the `hint`. Often leaving the option out is clearer.
10. **Never restyle, never rebuild.** No colour, size or radius classes; `className` is layout only (on RadioGroup the group, on Radio its row). Never draw radios from `<input type="radio">`, buttons or divs: the component already gives the native keyboard, the 40 tall row, the focus ring, the error and disabled looks, dark theme and forced colours.
11. **Translations:** labels, descriptions, legend, hint and error come from the translation files (Kinyarwanda, English, French) and wrap; "(Optional)" and the hidden "Error:" come from `FieldTextProvider`. Set `lang` on content in another language.

## Good examples

### A required question, nothing chosen

```tsx
import { Radio, RadioGroup } from "@/components/ui/radio";

export function PaymentFrequency() {
  return (
    <RadioGroup legend="How often do you want to pay into Ejo Heza?" name="paymentFrequency" required>
      <Radio value="monthly" label="Every month" />
      <Radio value="quarterly" label="Every 3 months" />
      <Radio value="yearly" label="Once a year" />
    </RadioGroup>
  );
}
```

### Options with descriptions

```tsx
import { Radio, RadioGroup } from "@/components/ui/radio";

export function EmploymentStatus() {
  return (
    <RadioGroup legend="What is your employment status?" hint="Choose the one that describes most of your income" name="employmentStatus" required>
      <Radio value="employed" label="Employed" description="An employer pays you a salary and declares your contributions" />
      <Radio value="self-employed" label="Self-employed" description="You run your own business and pay your own contributions" />
      <Radio value="retired" label="Retired" description="You have stopped working and receive, or have applied for, a pension" />
    </RadioGroup>
  );
}
```

### Checked on submit, focus to the first option

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function PensionPaymentStep({ onSave }: { onSave: (method: string) => void }) {
  const [method, setMethod] = React.useState("");
  const [error, setError] = React.useState("");
  const first = React.useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!method) {
      setError("Select how you want to receive your pension");
      first.current?.focus();
      return;
    }
    onSave(method);
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <RadioGroup
        legend="How do you want to receive your pension?"
        hint="You can change this later in your profile"
        name="pensionPayment"
        required
        error={error}
        value={method}
        onValueChange={(next) => {
          setMethod(next);
          setError("");
        }}
      >
        <Radio ref={first} value="bank" label="Bank account" />
        <Radio value="mtn" label="MTN Mobile Money" />
        <Radio value="airtel" label="Airtel Money" />
      </RadioGroup>
      <div>
        <Button type="submit">Save and continue</Button>
      </div>
    </form>
  );
}
```

### Yes or No side by side

```tsx
import { Radio, RadioGroup } from "@/components/ui/radio";

export function Dependants({ error }: { error?: string }) {
  return (
    <RadioGroup
      legend="Do you have dependants?"
      hint="Children under 21, or a spouse who depends on your income"
      name="hasDependants"
      orientation="horizontal"
      required
      error={error}
    >
      <Radio value="yes" label="Yes" />
      <Radio value="no" label="No" />
    </RadioGroup>
  );
}
```

### A follow-up field under the chosen option

```tsx
import { Input } from "@/components/ui/input";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function RefundDestination() {
  return (
    <RadioGroup legend="Where should we send your refund?" name="refundDestination" required>
      <Radio
        value="momo"
        label="Mobile money"
        reveal={<Input label="Mobile money number" hint="For example, 0788 123 456" type="tel" name="refundMomoNumber" autoComplete="tel" required />}
      />
      <Radio
        value="bank"
        label="Bank account"
        reveal={<Input label="Account number" hint="The account must be in your name" name="refundAccount" inputMode="numeric" spellCheck={false} required />}
      />
    </RadioGroup>
  );
}
```

### A setting with a safe default

```tsx
import { Radio, RadioGroup } from "@/components/ui/radio";

export function LetterLanguage() {
  return (
    <RadioGroup legend="Which language should we write to you in?" name="letterLanguage" defaultValue="rw" required>
      <Radio value="rw" label="Kinyarwanda" lang="rw" />
      <Radio value="en" label="English" lang="en" />
      <Radio value="fr" label="French" lang="fr" />
    </RadioGroup>
  );
}
```

### "I do not know" as a valid answer

```tsx
import { Radio, RadioGroup } from "@/components/ui/radio";

export function EmployerRegistered() {
  return (
    <RadioGroup legend="Has your employer registered you with RSSB?" hint="Your payslip shows an RSSB deduction if they have" name="employerRegistered" required>
      <Radio value="yes" label="Yes" />
      <Radio value="no" label="No" />
      <Radio value="unknown" label="I do not know" description="We will check with your employer" />
    </RadioGroup>
  );
}
```

### A dense desktop filter

```tsx
import { Button } from "@/components/ui/button";
import { Radio, RadioGroup } from "@/components/ui/radio";

export function ClaimStatusFilter() {
  return (
    <form className="grid w-fit gap-16">
      <RadioGroup legend="Claim status" name="claimStatus" defaultValue="all" size="sm" hideNecessity>
        <Radio value="all" label="All claims" />
        <Radio value="pending" label="Waiting for a decision" />
        <Radio value="approved" label="Approved" />
        <Radio value="rejected" label="Rejected" />
      </RadioGroup>
      <div>
        <Button type="submit" size="sm">
          Apply filter
        </Button>
      </div>
    </form>
  );
}
```

## Bad examples, with the fix

### A question answered for the person

```tsx bad
import { Radio, RadioGroup } from "@/components/ui/radio";

export function MaritalStatus() {
  return (
    <RadioGroup legend="What is your marital status?" name="maritalStatus" defaultValue="single" required>
      <Radio value="single" label="Single" />
      <Radio value="married" label="Married" />
      <Radio value="widowed" label="Widowed" />
      <Radio value="divorced" label="Divorced" />
    </RadioGroup>
  );
}
```

Fix: remove `defaultValue`. A question with legal weight starts with nothing chosen, so people answer it rather than pass it by (review only).

### Hand-built radios

```tsx bad raw-element colour-literal
export function PaymentMethod() {
  return (
    <div className="flex gap-16">
      <label>
        <input type="radio" name="method" value="bank" className="accent-[#3725c7]" /> Bank account
      </label>
      <label>
        <input type="radio" name="method" value="momo" className="accent-[#3725c7]" /> Mobile money
      </label>
    </div>
  );
}
```

Fix: `RadioGroup` with a legend and one `Radio` per option. The hand-built version has no question, no required state, no error, rows under 40 tall, side by side for no reason and a literal colour.

### Props from another library

```tsx bad unknown-prop unknown-value
import { Radio, RadioGroup } from "@/components/ui/radio";

export function ClaimFor() {
  return (
    <RadioGroup label="Who is this claim for?" onChange={() => {}} size="lg" orientation="row" name="claimFor">
      <Radio value="me" label="Me" />
      <Radio value="dependant" label="One of my dependants" />
    </RadioGroup>
  );
}
```

Fix: `legend` (not `label`) on the group, `onValueChange` (it receives the chosen value), `size="md"` (the radio has sm and md), `orientation="horizontal"` only for two short options.

### Yes and No as two buttons

```tsx bad
import { Button } from "@/components/ui/button";

export function DependantsButtons({ answer }: { answer: (yes: boolean) => void }) {
  return (
    <div className="grid gap-8">
      <p className="text-caption-medium text-secondary">Do you have dependants?</p>
      <div className="flex gap-8">
        <Button variant="outline" onClick={() => answer(true)}>
          Yes
        </Button>
        <Button variant="outline" onClick={() => answer(false)}>
          No
        </Button>
      </div>
    </div>
  );
}
```

Fix: a horizontal `RadioGroup` and one Continue Button. Buttons act, radios answer: the buttons give no selected state, no required state, no error and no way to change the answer before moving on (review only).
