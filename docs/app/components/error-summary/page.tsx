import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { FixUploadedRows } from "./_examples/bulk-upload";
import { MaternityLeaveClaim } from "./_examples/claim-submission";
import { ContributionDeclaration } from "./_examples/contribution-declaration";
import { PaymentNotSent } from "./_examples/description";
import { EmployerBankDetails } from "./_examples/employer-bank-details";
import { DateOfBirthInSummary } from "./_examples/fieldset-error";
import { EmployerContactPerson } from "./_examples/focus-on-submit";
import { AddDependant } from "./_examples/heading-level";
import { ContactDetails } from "./_examples/hero";
import { LongMessagesOnAPhone } from "./_examples/long-text";
import { ManyErrors } from "./_examples/many-errors";
import { MemberRegistration } from "./_examples/member-registration";
import { NextOfKinOneError } from "./_examples/one-error";
import { SignInDetails } from "./_examples/password-change";
import { MemberIdAndPhone } from "./_examples/summary-alone";
import { SummaryInThreeLanguages } from "./_examples/translated";
import { RowsInTheFile } from "./_examples/without-links";

export const metadata: Metadata = { title: "Error summary" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "error-summary", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import * as React from "react";
import { Button } from "@/components/ui/button";
import { ErrorSummary, useErrorSummary } from "@/components/ui/error-summary";
import { Input } from "@/components/ui/input";

export function UpdateContactDetails({ validate }: { validate: (form: FormData) => Record<string, string> }) {
  const summary = useErrorSummary();
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate(new FormData(event.currentTarget));
    setErrors(next);
    if (Object.keys(next).length) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary
        ref={summary.ref}
        errors={["phone", "email", "district", "sector"]
          .filter((name) => errors[name])
          .map((name) => ({ target: name, message: errors[name] }))}
      />
      <Input id="phone" label="Phone number" error={errors.phone} required type="tel" name="phone" autoComplete="tel" />
      <Input id="email" label="Email address" error={errors.email} type="email" name="email" autoComplete="email" />
      <Input id="district" label="District" error={errors.district} required name="district" />
      <Input id="sector" label="Sector" error={errors.sector} required name="sector" />
      <Button type="submit">Save contact details</Button>
    </form>
  );
}`;

/* The other exports of error-summary.tsx: one row each. */
const PARTS: { name: string; kind: string; what: string }[] = [
  {
    name: "useErrorSummary()",
    kind: "hook",
    what: "{ ref, focus }: pass ref to the ErrorSummary and call focus() in the submit handler after setting the errors. It moves focus to the summary once it is drawn.",
  },
  {
    name: "ErrorSummaryError",
    kind: "type",
    what: "{ message, target? }: message is the error next to the field, word for word; target is the id of the control to fix. Without target the error is plain text.",
  },
  {
    name: "focusErrorTarget(id)",
    kind: "function",
    what: "What a link does: focuses the control with that id and scrolls its label (or its Fieldset's legend) into view. Returns false when no element has the id.",
  },
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of error-summary.tsx"
      columns={[
        { label: "Part", width: "24%" },
        { label: "Kind", width: "14%" },
        { label: "What it does", width: "62%" },
      ]}
      rows={PARTS.map((p) => ({
        key: p.name,
        cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
      }))}
    />
  );
}

export default function ErrorSummaryPage() {
  const examples: ComponentExample[] = [
    /* ---- The summary ---- */
    {
      id: "summary",
      title: "The summary",
      notes: [
        'A plain surface with a red edge, the status-error icon and the heading "There is a problem", then one link per error. Each error is also shown next to its field, in exactly the same words, and the link goes to that field.',
        "target is the id you gave the Input. The links are in the order of the fields on the page.",
      ],
      a11y: "Each link moves focus to its control and scrolls the control's label to the top of the view, so the question, the box and its error under it show together. The control then reads its label and its error.",
      code: source("summary-alone"),
      render: <ExampleWidth id="summary" width="form"><MemberIdAndPhone /></ExampleWidth>,
    },
    {
      id: "one-error",
      title: "One error",
      notes: [
        "A form with more than three fields shows the summary after a submit with mistakes, even when only one answer is wrong. A form of three fields or fewer has no summary: it moves focus straight to the first field in error.",
      ],
      code: source("one-error"),
      render: <ExampleWidth id="one-error" width="form"><NextOfKinOneError /></ExampleWidth>,
    },
    {
      id: "many-errors",
      title: "Many errors",
      notes: [
        "Every error is listed, in the order of the fields, so the person can work down the page. Press a link near the end: the page scrolls to that field's label, not just the box.",
        "Write each error for its field; never sum them up (\"6 fields are wrong\") or group several fields under one link.",
      ],
      code: source("many-errors"),
      render: <ExampleWidth id="many-errors" width="form"><ManyErrors /></ExampleWidth>,
    },
    {
      id: "fieldset-error",
      title: "Error on a Fieldset",
      notes: [
        "A question in several parts (a date, a bank account) has one error, on its Fieldset. Its link goes to the first control in error, here the empty year; when no part is singled out, to the first control of the group.",
      ],
      a11y: "When the year gets focus, the page scrolls to the legend \"Date of birth\" if it fits in view with the field, so the person sees the whole question, its hint and its error.",
      code: source("fieldset-error"),
      render: <ExampleWidth id="fieldset-error" width="form"><DateOfBirthInSummary /></ExampleWidth>,
    },
    {
      id: "heading-level",
      title: "Heading level",
      notes: [
        "headingLevel sets the heading element; the style stays feature-bold. Keep the default 2 for a summary at the top of the page, above or under the page's h1. Use 3 or 4 inside a section or dialog whose own heading is one level up, as here under the h2 \"Add a dependant\".",
      ],
      code: source("heading-level"),
      render: <ExampleWidth id="heading-level" width="form"><AddDependant /></ExampleWidth>,
    },
    {
      id: "with-description",
      title: "With a sentence",
      notes: [
        "description adds one sentence under the heading when the person needs to know what happened, such as a payment that was not sent. Most summaries need none: the heading and the list say it.",
      ],
      code: source("description"),
      render: <ExampleWidth id="with-description" width="form"><PaymentNotSent /></ExampleWidth>,
    },
    {
      id: "without-links",
      title: "Errors without a field",
      notes: [
        "Rows of an uploaded file have no field on the page to go to: leave target out, and the error is plain text in the error colour. Name the row and say how to fix it.",
        "Group rows with the same mistake on one line (\"Rows 12, 13 and 27: ...\") so a file with many errors gives a short list.",
      ],
      code: source("without-links"),
      render: <ExampleWidth id="without-links" width="form"><RowsInTheFile /></ExampleWidth>,
    },
    {
      id: "focus-on-submit",
      title: "Focus on submit and the page title",
      notes: [
        "Press Save contact person with the form empty. useErrorSummary gives the summary a ref and focus(): call focus() in the submit handler right after setting the errors, and focus moves to the summary as soon as it is drawn. The page scrolls to it.",
        'While the summary shows, the page title starts with "Error: " (errorPrefix from FieldTextProvider, so it is translated). Look at the title of this tab after pressing Save.',
      ],
      a11y: 'Focus on the summary makes a screen reader read "There is a problem" and the list. The summary has no role alert: moving focus announces it, and a live region would read it twice. It is never a tab stop (tabIndex -1).',
      code: source("focus-on-submit"),
      render: <ExampleWidth id="focus-on-submit" width="form"><EmployerContactPerson /></ExampleWidth>,
    },

    /* ---- Words ---- */
    {
      id: "translated",
      title: "Words in Kinyarwanda and French",
      notes: [
        "The heading is errorSummaryTitle, one of the FieldTextProvider words that translate every form control (\"(Optional)\", the hidden \"Error:\" ...). Type the product's words as Partial<FieldText> and give them to the one provider. The messages are the form's own strings.",
      ],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="form"><SummaryInThreeLanguages /></ExampleWidth>,
    },
    {
      id: "long-messages",
      title: "Long messages on a phone",
      notes: [
        "French and Kinyarwanda run up to half again as long as English. Drawn here about a phone's width: the heading and every link wrap, the icon stays at the first line, and nothing is cut. The padding drops from 24 to 16 below the sm breakpoint.",
      ],
      code: source("long-text"),
      render: (
        <ExampleWidth id="long-messages" width="form">
          <LongMessagesOnAPhone />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB forms ---- */
    {
      id: "member-registration",
      title: "Member registration",
      notes: [
        "As it looks after a first Register with mistakes. The last name is empty, the national ID is short and the date of birth has no month: the date's one error links to the month. Fix a field and its error clears as you type; press Register again and the summary updates and takes focus.",
      ],
      code: source("member-registration"),
      render: <ExampleWidth id="member-registration" width="form"><MemberRegistration /></ExampleWidth>,
    },
    {
      id: "contribution-declaration",
      title: "Contribution declaration",
      notes: [
        "An employer declares a month. The year is missing, the gross salaries have a decimal part and the contribution is empty. Amounts are whole RWF with the unit in the label; the error says the format with an example.",
      ],
      code: source("contribution-declaration"),
      render: <ExampleWidth id="contribution-declaration" width="form"><ContributionDeclaration /></ExampleWidth>,
    },
    {
      id: "claim-submission",
      title: "Claim submission",
      notes: [
        "A maternity leave claim. 31 September is not a real date, so the whole date is marked and the link goes to the day; the employer TIN is empty. The member ID and mobile money number are right and show no error.",
      ],
      code: source("claim-submission"),
      render: <ExampleWidth id="claim-submission" width="form"><MaternityLeaveClaim /></ExampleWidth>,
    },
    {
      id: "employer-bank-details",
      title: "Employer bank details",
      notes: [
        "The bank name is missing and the account number typed again does not match. The match error sits on the second number, the one to type again, and says what to do.",
      ],
      code: source("employer-bank-details"),
      render: <ExampleWidth id="employer-bank-details" width="form"><EmployerBankDetails /></ExampleWidth>,
    },
    {
      id: "password-change",
      title: "Password change",
      notes: [
        "Sign-in details in account settings: the current password is empty and the new one is too short. The values the person typed stay in the boxes; only what is wrong is listed.",
      ],
      code: source("password-change"),
      render: <ExampleWidth id="password-change" width="form"><SignInDetails /></ExampleWidth>,
    },
    {
      id: "bulk-upload",
      title: "Staff tool: bulk upload with row errors",
      notes: [
        "An RSSB officer imports an employer's file of 120 employees. 117 rows were added; the three rows with mistakes are shown as small forms to fix in place, one Fieldset per row, and the summary links to each wrong cell. The sentence under the heading says what was imported.",
        "Name the row and the person in every message, so the list makes sense on its own.",
      ],
      code: source("bulk-upload"),
      render: <ExampleWidth id="bulk-upload" width="wide"><FixUploadedRows /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="error-summary"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero" width="form"><ContactDetails /></ExampleWidth>,
      }}
      usage={{
        path: "/app/profile/contact-details.tsx",
        code: usageCode,
        intro: (
          <>
            After a submit with mistakes in a form of more than three fields, the error summary lists every answer to fix at the top of the form, and focus moves
            to it. Each error is a link to its field, and each field also shows its own error. Put it first in the form, or at the top of <Code>main</Code> under the
            back link and above the page&apos;s <Code>h1</Code>.
          </>
        ),
        guidance: [
          "Validate on submit. More than three fields: show the summary and call focus() from useErrorSummary. Three fields or fewer: no summary, focus the first field in error.",
          "Show the summary even for one error in a long form. With no errors it draws nothing.",
          "Every error in the summary is also shown next to its field (Input error, Fieldset error), in exactly the same words.",
          "List the errors in the order of the fields on the page.",
          "target is the control's id: the Input's id, or the first control in error inside a Fieldset (its first control when you cannot tell which part is wrong).",
          'Add "Error: " to the start of the page title while the summary shows, with errorPrefix from FieldTextProvider, so it is translated: "Error: Contact details - RSSB".',
          'Keep the heading "There is a problem" (errorSummaryTitle in FieldTextProvider); change title only to translate it.',
          "Never disable the submit Button to avoid errors; keep it enabled and let the summary explain.",
          "Not for a message about the whole service (a payment that failed, the service being down): that is a page message, not a list of answers to fix.",
          "Never dismiss it with a close button: it goes when the errors are fixed and the form is sent again.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
