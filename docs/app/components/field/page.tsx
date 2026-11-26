import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { NewPassword } from "./_examples/action-text";
import { FindMember } from "./_examples/action-icon";
import { HomeAddress } from "./_examples/address";
import { BankAccount } from "./_examples/bank-account";
import { BoxSizes } from "./_examples/box-sizes";
import { BoxSlots } from "./_examples/box-slots";
import { MemberId as BuiltMemberId } from "./_examples/build-control";
import { ContactDetails } from "./_examples/contact-details";
import { DateOfBirthStep } from "./_examples/date-of-birth";
import { MobileMoneyNumber } from "./_examples/disabled";
import { EmployerDetails } from "./_examples/employer-details";
import { PhoneNumber } from "./_examples/with-error";
import { RegistrationWithErrorSummary } from "./_examples/error-summary";
import { EmployerContact } from "./_examples/fieldset-disabled";
import { NextOfKin } from "./_examples/fieldset-hint-error";
import { DateOfBirth as DateOfBirthLegend } from "./_examples/fieldset-legend";
import { DateOfBirth as HeroDateOfBirth } from "./_examples/hero";
import { SearchMembers } from "./_examples/hidden-label";
import { MemberId } from "./_examples/hint";
import { NationalId as NationalIdWithError } from "./_examples/hint-and-error";
import { FullName } from "./_examples/label-only";
import { YourEmployer } from "./_examples/legend-heading";
import { EmployeeContribution } from "./_examples/long-labels";
import { MemberRegistration } from "./_examples/member-registration";
import { Email } from "./_examples/optional";
import { MemberId as ReadOnlyMemberId } from "./_examples/read-only";
import { NationalId } from "./_examples/required";
import { SignUpInThreeLanguages } from "./_examples/translated";

export const metadata: Metadata = { title: "Field" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "field", "_examples");
function source(...files: string[]) {
  return files
    .map((file) => {
      const code = readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
        .replace(/@\/registry\/ui\//g, "@/components/ui/")
        .trimEnd();
      return files.length > 1 ? `// ${file}.tsx\n${code}` : code;
    })
    .join("\n\n");
}

const usageCode = `import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function BankDetails({ errors }: { errors: { account?: string } }) {
  return (
    <Fieldset legend="Bank account for your pension" hint="The account must be in your name" required error={errors.account}>
      <div className="grid gap-24 sm:grid-cols-2">
        <Input label="Bank name" name="bankName" autoComplete="off" />
        <Input label="Account number" name="accountNumber" inputMode="numeric" spellCheck={false} autoComplete="off" />
      </div>
    </Fieldset>
  );
}`;

/* The exports of field.tsx: one row each. */
const PARTS: { name: string; kind: string; what: string }[] = [
  {
    name: "Fieldset",
    kind: "component",
    what: "A group of controls under one question: the legend (caption-bold text-primary, one step stronger than the field labels under it), the hint 4 under it, the controls 16 under the hint, then the error 8 under the controls, with the hint still shown (aria-describedby on the fieldset: the hint, then the error). Props: legend, hint, error, required, hideNecessity, disabled, legendStyle, plus fieldset attributes. legendStyle=\"label\" draws the legend as a field label, for a set of options with no labels of their own (CheckboxGroup and RadioGroup set it). Only an optional legend is marked, with \"(Optional)\".",
  },
  {
    name: "FieldsetReset",
    kind: "component",
    what: "Ends the Fieldset around it, for a follow-up question inside a group's option (Radio reveal): the field inside shows its own \"(Optional)\" and its own error, and does not turn red with the group's error. disabled (and a disabled group) still carries through.",
  },
  { name: "Field", kind: "component", what: "The label above one control, the hint or the error under it, ids wired. Props in the table above. For building RSSB controls." },
  {
    name: "useFieldControl()",
    kind: "hook",
    what: "Inside a Field: { id, labelId, describedBy, invalid, required, disabled, readOnly }. Null outside a Field.",
  },
  {
    name: "useFieldset()",
    kind: "hook",
    what: "Inside a Fieldset: { invalid, disabled, grouped }. Group controls (checkboxes, radios) draw border-error and disabled from it. Null outside a Fieldset and under a FieldsetReset.",
  },
  {
    name: "FieldLabel",
    kind: "component",
    what: 'A label in caption-medium text-secondary, with "(Optional)" in caption-regular text-muted unless required: required, hideNecessity, visuallyHidden, plus label attributes.',
  },
  { name: "FieldHint", kind: "component", what: "The hint paragraph under the control, caption-regular text-muted. Give it the id the control's aria-describedby names." },
  { name: "FieldError", kind: "component", what: 'The error paragraph, in place of the hint: status-error icon, hidden "Error:" prefix, message in caption-regular text-error. Not a live region.' },
  {
    name: "FieldBox",
    kind: "component",
    what: "The field box: size (sm 36, md 40, lg 48), invalid, disabled, readOnly, start, end, action; the control is its direct child with fieldControlClasses().",
  },
  { name: "fieldBoxClasses(state)", kind: "function", what: "The box classes by size and state, for a control that draws the box on its own element." },
  {
    name: "fieldControlClasses()",
    kind: "function",
    what: "Classes for the native control inside a FieldBox: fills the box, value and placeholder colours, the peer the focus layer follows.",
  },
  {
    name: "FieldAction",
    kind: "component",
    what: "The field's one action, as tall as the box inside its border: text (link colour) or icon (icon-strong, needs aria-label); size, icon, plus button attributes.",
  },
  {
    name: "FieldTextProvider",
    kind: "component",
    what: "Sets the words of every form control: optional, errorPrefix, show, hide, showPassword, hidePassword, passwordShown, passwordHidden; required (the hidden word after a required CheckboxGroup's legend); clearSearch (SearchField); errorSummaryTitle (ErrorSummary); characterCount(n, limit), charactersRemaining(n), charactersTooMany(n) (Textarea); verifying, resendWait, resendInOneMinute, resendInThirtySeconds, resendReady, resendAction, resendSent (OtpInput). Unset words stay English (defaultFieldText). The count and its words are functions: set them from a client component.",
  },
  { name: "useFieldText()", kind: "hook", what: "The words in effect here (FieldTextProvider, else English), for a control that shows or announces them." },
  { name: "ControlSize", kind: "type", what: '"sm" | "md" | "lg": the control heights 36 / 40 / 48, the Button heights.' },
];

function Parts() {
  return (
    <DocTable
      caption="Exports of field.tsx"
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

export default function FieldPage() {
  const examples: ComponentExample[] = [
    /* ---- One field ---- */
    {
      id: "label-only",
      title: "Label only",
      notes: [
        'The smallest field: a label and the box, 4 apart. The label is the question as a noun phrase in sentence case, above the box and always visible: no colon, no "Enter", and never a placeholder in its place.',
      ],
      code: source("label-only"),
      render: <ExampleWidth id="label-only" width="field"><FullName /></ExampleWidth>,
    },
    {
      id: "required",
      title: "Required",
      notes: [
        'A required field shows no mark: required sets required and aria-required on the control. No asterisk, no red dot. Most fields are required, so marking them all would only add noise.',
      ],
      a11y: 'Screen readers announce "required" from the attribute: "National ID number, required".',
      code: source("required"),
      render: <ExampleWidth id="required" width="field"><NationalId /></ExampleWidth>,
    },
    {
      id: "optional",
      title: "Optional",
      notes: [
        'Leave required off and "(Optional)" follows the label, lighter than it. Ask only for what the service needs, so optional fields stay rare and everyone sees which ones they can skip.',
      ],
      a11y: '"(Optional)" has no attribute to carry it, so it is read as part of the label: "Email address (Optional)".',
      code: source("optional"),
      render: <ExampleWidth id="optional" width="field"><Email /></ExampleWidth>,
    },
    {
      id: "with-hint",
      title: "With a hint",
      notes: [
        "One short sentence under the box, 4 below it: the format, or where to find the answer. Prefer a hint to a placeholder, which disappears as soon as someone types.",
      ],
      code: source("hint"),
      render: <ExampleWidth id="with-hint" width="field"><MemberId /></ExampleWidth>,
    },
    {
      id: "with-error",
      title: "With an error",
      notes: [
        "The error sits under the box, 4 below it: the status-error icon, the message in text-error, and a red edge on the box. What the person typed stays in the box.",
        'Say what went wrong and how to fix it, in the words of the label. Never "Invalid", "This field is required", "Please" or "Sorry".',
      ],
      a11y: 'The control gets aria-invalid, and aria-describedby names the error. A visually hidden "Error:" leads the message, so it is read as "Error: Enter a phone number, like 0788 123 456 or +250 788 123 456" when the field gets focus.',
      code: source("with-error"),
      render: <ExampleWidth id="with-error" width="field"><PhoneNumber /></ExampleWidth>,
    },
    {
      id: "hint-and-error",
      title: "Error in place of the hint",
      notes: [
        "The error takes the hint's place under the box while it shows, so the field keeps one line of message and never grows two. Write the error so it still says what to type.",
      ],
      a11y: 'aria-describedby names the message that shows: the error while there is one ("Error: Enter all 16 digits of your national ID"), else the hint.',
      code: source("hint-and-error"),
      render: <ExampleWidth id="hint-and-error" width="field"><NationalIdWithError /></ExampleWidth>,
    },
    {
      id: "read-only",
      title: "Read-only",
      notes: [
        'Shown and sent with the form but not editable: no fill, a light edge, the value at full contrast, still focusable. A read-only value is not an answer the person gives, so the label shows no "(Optional)". Say in the hint how to change it.',
      ],
      code: source("read-only"),
      render: <ExampleWidth id="read-only" width="field"><ReadOnlyMemberId /></ExampleWidth>,
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: [
        "Only for a field that does not apply yet, with the reason in the hint. The label and hint keep their colours, so people can still read what the field is; the box turns bg-subtle and the control cannot be focused or sent. Often it is better to show the field only when it applies.",
      ],
      code: source("disabled"),
      render: <ExampleWidth id="disabled" width="field"><MobileMoneyNumber /></ExampleWidth>,
    },

    /* ---- Fieldset ---- */
    {
      id: "fieldset-legend",
      title: "Fieldset with a legend",
      notes: [
        'Several controls that answer one question sit in a Fieldset. The legend asks the question one step stronger than the labels under it (caption-bold, text-primary), so the question and its parts read in order; the fields start 16 under it. An optional group\'s legend ends with "(Optional)"; the inputs inside never show it. Your own grid lays them out side by side.',
        "A set of options is different: CheckboxGroup and RadioGroup are Fieldsets whose legend is the options' only label, so it is drawn as a field label.",
      ],
      a11y: 'A native fieldset and legend: a screen reader reads "Date of birth, group" on entering it, then each short label (Day, Month, Year).',
      code: source("fieldset-legend"),
      render: <ExampleWidth id="fieldset-legend" width="form"><DateOfBirthLegend /></ExampleWidth>,
    },
    {
      id: "fieldset-hint-error",
      title: "Fieldset with a hint and an error",
      notes: [
        "The order is legend, hint, fields, error. The hint is the instruction for the whole question, so it sits 4 under the legend and people read it before they answer; the fields start 16 under it. The group's one error sits 8 under the fields, and the hint stays. Every input inside draws the red edge unless it sets invalid to false: mark only the part that is wrong (here the phone number).",
      ],
      a11y: "aria-describedby on the fieldset names the hint, then the error, read when focus enters the group. The input in error gets aria-invalid; its own label stays short.",
      code: source("fieldset-hint-error"),
      render: <ExampleWidth id="fieldset-hint-error" width="wide"><NextOfKin /></ExampleWidth>,
    },
    {
      id: "fieldset-disabled",
      title: "Disabled fieldset",
      notes: [
        'disabled on the Fieldset disables every control inside it (the native fieldset does) and draws them disabled. Say why in the hint under the legend.',
      ],
      code: source("fieldset-disabled"),
      render: <ExampleWidth id="fieldset-disabled" width="wide"><EmployerContact /></ExampleWidth>,
    },
    {
      id: "legend-as-heading",
      title: "Legend as a heading",
      notes: [
        "Pass a heading element as the legend when the question heads its own part of the page: an h2 for one question in a longer form, as here, or the page's h1 when the page asks this one question. Its own classes set its size; the fieldset keeps its name, and \"(Optional)\", on an optional question, follows the heading in the caption style.",
      ],
      code: source("legend-heading"),
      render: <ExampleWidth id="legend-as-heading" width="wide"><YourEmployer /></ExampleWidth>,
    },

    /* ---- Words ---- */
    {
      id: "translated",
      title: "Words in Kinyarwanda and French",
      notes: [
        'Pick a language: "(Optional)", the hidden "Error:" and the password\'s Show / Hide come from FieldTextProvider; the labels, hints and errors are the form\'s own strings. Both come from the product\'s translation files. Put one provider around the app or the form per language, and set lang on the content.',
      ],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="form"><SignUpInThreeLanguages /></ExampleWidth>,
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        "French and Kinyarwanda labels run up to half again as long as English. Drawn here 400 wide, about a phone's width: labels, hints and errors wrap, \"(Optional)\" wraps with the label as a separate word, and the box keeps its height. Never fix the width of text or truncate a label.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <EmployeeContribution />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB forms ---- */
    {
      id: "member-registration",
      title: "Member registration",
      notes: [
        "Three Inputs, one question each. The national ID and phone number are required; email is optional and says so. IDs are text fields with a numeric keyboard, never type number; the phone field takes any format and the service normalises it.",
      ],
      code: source("member-registration"),
      render: <ExampleWidth id="member-registration" width="form"><MemberRegistration /></ExampleWidth>,
    },
    {
      id: "employer-details",
      title: "Employer details",
      notes: [
        "An employer's TIN, name and sector. The hints say where each answer is written (the RDB certificate) and give an example for the free-text sector. The TIN has one digit missing: the error says the format, and the value stays in the box.",
      ],
      code: source("employer-details"),
      render: <ExampleWidth id="employer-details" width="form"><EmployerDetails /></ExampleWidth>,
    },
    {
      id: "bank-account",
      title: "Bank account",
      notes: [
        "A bank account is one question in two parts: a Fieldset whose legend says what the account is for, the hint under it with the one condition, and two Inputs side by side from the sm breakpoint.",
      ],
      code: source("bank-account"),
      render: <ExampleWidth id="bank-account" width="wide"><BankAccount /></ExampleWidth>,
    },
    {
      id: "date-of-birth",
      title: "Date of birth, checked on submit",
      notes: [
        'Press Continue: the year is missing, so the group shows one error under the fields, "Date of birth must include a year", only the year turns red and focus moves to it; the hint stays under the legend. Try a 31 in the month: the whole date is marked, "Date of birth must be a real date". Fill all three to save.',
      ],
      a11y: "The error is not a live region: it is read with the fieldset when focus lands on the year. The status line under the button announces the save.",
      code: source("date-of-birth"),
      render: <ExampleWidth id="date-of-birth" width="form"><DateOfBirthStep /></ExampleWidth>,
    },
    {
      id: "address",
      title: "Address",
      notes: [
        "Province, district and sector in one Fieldset, three across from the sm breakpoint and stacked on a phone. The autocomplete values (address-level1 to 3) let the browser fill them in.",
      ],
      code: source("address"),
      render: <ExampleWidth id="address" width="wide"><HomeAddress /></ExampleWidth>,
    },
    {
      id: "contact-details",
      title: "Contact details with a read-only member ID",
      notes: [
        "A profile form mixes the three kinds of field: the member ID is shown read-only with no mark, the phone number is required and filled in, the email is optional.",
      ],
      code: source("contact-details"),
      render: <ExampleWidth id="contact-details" width="form"><ContactDetails /></ExampleWidth>,
    },
    {
      id: "error-summary",
      title: "Error summary after submit",
      notes: [
        "The form as it looks after a first Register with mistakes. More than three fields, so the errors are also listed at the top: each link moves focus to its field. Every field keeps its own error, and the bank account's one error sits on its Fieldset with only the empty account number in red.",
        "Fix a field and its error clears as you type. Press Register again: the summary updates and takes focus; with no errors left, the status line says so.",
      ],
      a11y: 'On submit, focus moves to the summary, so a screen reader reads "There is a problem" and the list. Each link focuses its control, which then reads its label and error.',
      code: source("error-summary"),
      render: <ExampleWidth id="error-summary" width="wide"><RegistrationWithErrorSummary /></ExampleWidth>,
    },

    /* ---- Building RSSB controls ---- */
    {
      id: "use-field-control",
      title: "Building a control with useFieldControl",
      notes: [
        "For design-system builders only (Textarea, Select, SearchField, OtpInput). Field draws the label above the control and the hint or the error under it; the control inside reads useFieldControl() and puts the id, aria-describedby, aria-invalid, required, disabled and read-only state on its native element, inside a FieldBox with fieldControlClasses(). This is Input, shortened; the five examples after it use this TextControl.",
        "Product code never does this: it uses Input and the other RSSB controls. A raw element wrapped in Field or FieldBox to stand in for a missing control is a gap to report, not a fix.",
      ],
      code: source("text-control", "build-control"),
      render: <ExampleWidth id="use-field-control" width="field"><BuiltMemberId /></ExampleWidth>,
    },
    {
      id: "hidden-label",
      title: "Hidden label",
      notes: [
        "hideLabel keeps the label for screen readers only and adds no space above the box. It exists for SearchField and OtpInput, whose purpose the magnifier, the placeholder or the cells already show; they also hide \"(Optional)\". Never on Input: its label is always visible.",
      ],
      code: source("hidden-label"),
      render: <ExampleWidth id="hidden-label" width="field"><SearchMembers /></ExampleWidth>,
    },
    {
      id: "field-box-slots",
      title: "FieldBox start and end",
      notes: [
        'start holds an icon or a leading text before the value, end a trailing text after it, 8 from the value. Both are decorative and aria-hidden, so the label carries the unit ("Monthly salary in RWF"). Input fills them from leadingIcon, leadingText and trailingText.',
      ],
      code: source("box-slots"),
      render: <ExampleWidth id="field-box-slots" width="field"><BoxSlots /></ExampleWidth>,
    },
    {
      id: "field-box-sizes",
      title: "FieldBox sizes",
      notes: [
        "size sets the box height: sm 36, md 40 (default) and lg 48, the Button heights, so a field and a button in one row line up. sm takes 14px text, which makes iOS zoom in on focus.",
      ],
      code: source("box-sizes"),
      render: <ExampleWidth id="field-box-sizes" width="field"><BoxSizes /></ExampleWidth>,
    },
    {
      id: "field-action-text",
      title: "FieldAction: Show and Hide",
      notes: [
        'A text action in text-link, inside the box at its end, as tall as the box inside its border. The visible word says what a press does ("Show", then "Hide"); the words come from FieldTextProvider. This is how Input draws its password toggle: product code writes type password on Input.',
      ],
      a11y: 'The button\'s name is the whole action ("Show password", then "Hide password"), with no aria-pressed; a polite status says "Your password is shown" or "hidden" after each press.',
      code: source("action-text"),
      render: <ExampleWidth id="field-action-text" width="field"><NewPassword /></ExampleWidth>,
    },
    {
      id: "field-action-icon",
      title: "FieldAction: icon",
      notes: [
        "An icon action (icon-strong, 16 at sm and 20 at md and lg) in a square as tall as the box. It is SearchField's Clear: shown only while there is a value, it empties the box and puts focus back in it. A field owns at most one action; any other action is a Button beside the field.",
      ],
      a11y: 'An icon action has no visible text, so it needs an aria-label that names the action: "Clear search".',
      code: source("action-icon"),
      render: <ExampleWidth id="field-action-icon" width="field"><FindMember /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="field"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero" width="form"><HeroDateOfBirth /></ExampleWidth>,
      }}
      usage={{
        path: "/app/pension/bank-details.tsx",
        code: usageCode,
        intro: (
          <>
            field.tsx holds the parts every RSSB form control shares: the label (with &quot;(Optional)&quot; on an optional field), the hint, the error, the
            field box and the field&apos;s own action. In product code you use one part directly: <Code>Fieldset</Code>, to group the controls that answer one
            question.
          </>
        ),
        guidance: [
          "Copy field.tsx beside input.tsx (and the other form controls): they import it.",
          "A Fieldset's legend is the question, in sentence case; end it with a question mark when it is one.",
          "Put the group's error on the Fieldset, not on every input; set invalid to false on the inputs that are fine.",
          "One Fieldset per question. Do not nest them, and do not use one just to draw a box around a form.",
          "Never wrap a raw input, select or textarea in Field or FieldBox in product code: use the RSSB control, or report the gap.",
          "Use a Fieldset when several fields answer one question: a date in three parts, an address, a bank account. For a set of options use CheckboxGroup or RadioGroup, which are Fieldsets already. A single Input has its own label and needs none.",
          'Order is label, control, then one message: the hint, or the error in its place. A Fieldset is legend, hint, controls, error: its hint stays under the legend.',
          'Mark only optional questions, with "(Optional)" after the label or legend; required ones show no mark and carry required and aria-required.',
          "Errors are not live regions: an error is read with its field when the field gets focus, and on submit the form moves focus to the error summary (more than three fields) or the first field in error.",
          "A third-party control, such as a date picker, is never wrapped in Field in product code: report the missing control.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
