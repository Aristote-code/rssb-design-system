import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, loadSpec, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { BankAccountForPension } from "./_examples/bank-account";
import { ContributionAmount } from "./_examples/contribution-amount";
import { BankTransferReference } from "./_examples/copyable";
import { FullName } from "./_examples/empty";
import { MobileMoneyNumber } from "./_examples/disabled";
import { EmployerTin } from "./_examples/employer-tin";
import { NationalId as NationalIdWithError } from "./_examples/with-error";
import { ErrorMessages } from "./_examples/error-messages";
import { FullName as FilledFullName } from "./_examples/filled";
import { MemberIdField } from "./_examples/hero";
import { MemberId } from "./_examples/hint";
import { HoverAndFocus } from "./_examples/hover-focus";
import { DateOfBirth } from "./_examples/in-a-group";
import { MemberIdWithIcon } from "./_examples/leading-icon";
import { EmployerNameSizes } from "./_examples/leading-icon-sizes";
import { GrossSalary } from "./_examples/leading-text";
import { LongLabelsOnAPhone } from "./_examples/long-labels";
import { FindMember } from "./_examples/member-lookup";
import { RegisterOnAPhone } from "./_examples/mobile-form";
import { NationalIdNumber } from "./_examples/national-id";
import { PasswordSizes } from "./_examples/password-sizes";
import { PhoneNumbers } from "./_examples/phone-formats";
import { MemberId as ReadOnlyMemberId } from "./_examples/read-only";
import { NameAndEmail } from "./_examples/required-optional";
import { SignIn } from "./_examples/sign-in";
import { MemberIdLarge } from "./_examples/size-lg";
import { MemberIdMedium } from "./_examples/size-md";
import { MemberIdSmall } from "./_examples/size-sm";
import { FindMemberRows } from "./_examples/sizes-with-buttons";
import { StatementEmail } from "./_examples/statement-email";
import { InputStates } from "./_examples/states";
import { ContributionsToolbar } from "./_examples/toolbar";
import { PasswordInKinyarwandaAndFrench } from "./_examples/translated";
import { ContributionRate } from "./_examples/trailing-text";
import { HealthFacility } from "./_examples/trailing-icon";
import { NationalIdChecked } from "./_examples/success";
import { EmailAddress } from "./_examples/type-email";
import { NewPassword } from "./_examples/type-password";
import { PhoneNumber } from "./_examples/type-tel";
import { CompanyName } from "./_examples/type-text";
import { CompanyWebsite } from "./_examples/type-url";
import { ContactDetailsForm } from "./_examples/validation";
import "./states.css";

export const metadata: Metadata = { title: "Input" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "input", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ContactDetails({ errors }: { errors: { phone?: string } }) {
  return (
    <form noValidate className="grid gap-24">
      <Input
        label="Phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        required
        type="tel"
        name="phone"
        autoComplete="tel"
        error={errors.phone}
      />
      <Input label="Email address" type="email" name="email" autoComplete="email" />
      <div className="flex gap-8">
        <Button type="submit">Save details</Button>
      </div>
    </form>
  );
}`;

/** Size facts from the spec, plus the parts of the box that do not change with size. */
function sizeNote(name: "sm" | "md" | "lg", detail: string) {
  const s = loadSpec("input").sizes.find((x) => x.name === name);
  return (
    <>
      <Code>{name}</Code>
      {s?.default ? " (default)" : ""}: {s?.use} {detail}
    </>
  );
}

export default function InputPage() {
  const examples: ComponentExample[] = [
    /* ---- Basics ---- */
    {
      id: "default",
      title: "Default",
      notes: [
        'The empty field: a label above the box, 4 apart. The label is the question as a noun phrase in sentence case, with no colon and no "Enter". A required field shows no mark. There is no placeholder: it would disappear as soon as someone types.',
      ],
      code: source("empty"),
      render: <ExampleWidth id="default" width="field"><FullName /></ExampleWidth>,
    },
    {
      id: "filled",
      title: "Filled",
      notes: ["The same field with a value: the value in text-primary at full contrast, the edge unchanged. Nothing marks a value as right unless the system checked it (see Checked); a wrong one gets the error state."],
      code: source("filled"),
      render: <ExampleWidth id="filled" width="field"><FilledFullName /></ExampleWidth>,
    },
    {
      id: "with-hint",
      title: "With a hint",
      notes: [
        "One short sentence under the box, 4 below it: the format, or where to find the answer. It stays while someone types, so it does the job people often give a placeholder; an error takes its place.",
      ],
      a11y: "The hint is linked with aria-describedby, so it is read after the label when the field gets focus.",
      code: source("hint"),
      render: <ExampleWidth id="with-hint" width="field"><MemberId /></ExampleWidth>,
    },
    {
      id: "required-and-optional",
      title: "Required and optional",
      notes: [
        'Only the optional field is marked: leave required off and "(Optional)" follows the label, lighter than it. required shows no mark and sets required and aria-required. Never an asterisk or colour alone. Ask only for what the service needs, so optional fields stay rare.',
      ],
      a11y: 'Screen readers announce "required" from the attribute; "(Optional)" is read as part of the label.',
      code: source("required-optional"),
      render: <ExampleWidth id="required-and-optional" width="field"><NameAndEmail /></ExampleWidth>,
    },

    /* ---- Sizes ---- */
    {
      id: "small",
      title: "Small",
      notes: [sizeNote("sm", "The Show / Hide action in caption-medium. Every size: a 1px border-soft edge with shadow-control, radius-md (8), content 12 from the edge, 8 between an icon or affix and the value.")],
      code: source("size-sm"),
      render: <ExampleWidth id="small" width="field"><MemberIdSmall /></ExampleWidth>,
    },
    {
      id: "medium",
      title: "Medium",
      notes: [sizeNote("md", "The Show / Hide action in content-accent. Leave size off for md.")],
      code: source("size-md"),
      render: <ExampleWidth id="medium" width="field"><MemberIdMedium /></ExampleWidth>,
    },
    {
      id: "large",
      title: "Large",
      notes: [sizeNote("lg", "The Show / Hide action in content-accent. The label, hint and error keep the same caption-medium text at every size.")],
      code: source("size-lg"),
      render: <ExampleWidth id="large" width="field"><MemberIdLarge /></ExampleWidth>,
    },
    {
      id: "sizes-with-buttons",
      title: "Sizes next to buttons",
      notes: [
        "Input sizes are the Button heights, 36, 40 and 48, so an Input and the Button beside it share one size prop and line up. Align the row on the bottom edge (items-end) and keep hints out of the row, so the boxes and buttons share top and bottom.",
      ],
      code: source("sizes-with-buttons"),
      render: <ExampleWidth id="sizes-with-buttons" width="form"><FindMemberRows /></ExampleWidth>,
    },

    /* ---- States ---- */
    {
      id: "hover-and-focus",
      title: "Hover and focus",
      notes: [
        "Hover turns the edge border-primary. Focus, from a click or the keyboard, adds the focus ring: 2px border-focus, 2px outside the box. With an error the edge stays border-error on hover and focus, and the ring still shows. Drawn statically here; in use the box follows the pointer and keyboard on its own.",
      ],
      code: source("hover-focus"),
      render: <ExampleWidth id="hover-and-focus" width="wide"><HoverAndFocus /></ExampleWidth>,
    },
    {
      id: "error",
      title: "Error",
      notes: [
        "The error sits under the box in place of the hint, 4 below it: the status-error icon, the message in text-error and a red edge on the box. What the person typed stays in the box.",
        'Say what went wrong and how to fix it, in the words of the label. Never "Invalid", "This field is required", "Please" or "Sorry".',
      ],
      a11y: 'The input gets aria-invalid, and aria-describedby names the error, so a screen reader reads "Error: Enter all 16 digits of your national ID" when the field gets focus.',
      code: source("with-error"),
      render: <ExampleWidth id="error" width="field"><NationalIdWithError /></ExampleWidth>,
    },
    {
      id: "success",
      title: "Checked",
      notes: [
        'success says what the system checked and against what, in plain words: "Matches the national ID register: Ineza Julie". A status-success tick in text-success sits at the end of the box, and the sentence under it with the same tick, in the hint\'s place. The edge does not change, so green never competes with focus or an error. Press Check ID number, then change a digit: the check is gone until it runs again.',
        'Use it only when the system really checked something the person could have got wrong: a number found in a register, a phone number confirmed. Never "Valid", "OK" or a lone tick, and never a tick on every filled field. An error wins over it.',
      ],
      a11y: "The sentence is announced politely when it appears and is named by aria-describedby, so it is read again with the field. The tick in the box is decorative.",
      code: source("success"),
      render: <ExampleWidth id="success" width="field"><NationalIdChecked /></ExampleWidth>,
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: [
        "Only for a field that does not apply yet, with the reason in the hint. The box turns bg-subtle and the value text-neutral-disabled; the label and hint keep their colours so people can still read them. A disabled field cannot be focused and is not sent. Often it is better to show the field only when it applies.",
      ],
      code: source("disabled"),
      render: <ExampleWidth id="disabled" width="field"><MobileMoneyNumber /></ExampleWidth>,
    },
    {
      id: "read-only",
      title: "Read-only",
      notes: [
        'Shown and sent with the form, but not editable: no fill, a border-default edge, the value at full contrast, still focusable. It is not an answer the person gives, so the label shows no "(Optional)". Say in the hint how to change it. To let people check answers before sending, show a summary of labels and values instead.',
      ],
      code: source("read-only"),
      render: <ExampleWidth id="read-only" width="field"><ReadOnlyMemberId /></ExampleWidth>,
    },

    /* ---- Slots ---- */
    {
      id: "leading-icon",
      title: "Leading icon",
      notes: [
        "An RSSB icon name in leadingIcon, in icon-default before the value. It is decorative and hidden from screen readers; the label carries the meaning. Most fields need none: add one only where it helps people recognise the field at a glance.",
      ],
      code: source("leading-icon"),
      render: <ExampleWidth id="leading-icon" width="field"><MemberIdWithIcon /></ExampleWidth>,
    },
    {
      id: "leading-icon-sizes",
      title: "Leading icon at each size",
      notes: ["The icon is 16 at sm and 20 at md and lg, as in Button, always 8 from the value. A disabled field draws it in text-neutral-disabled."],
      code: source("leading-icon-sizes"),
      render: <ExampleWidth id="leading-icon-sizes" width="field"><EmployerNameSizes /></ExampleWidth>,
    },
    {
      id: "leading-text",
      title: "Leading text",
      notes: [
        'leadingText shows a short fixed text before the value, in text-muted. Screen readers do not read it, so the label says it too: "Gross monthly salary in RWF". Never a fixed country code on a phone number.',
      ],
      code: source("leading-text"),
      render: <ExampleWidth id="leading-text" width="field"><GrossSalary /></ExampleWidth>,
    },
    {
      id: "trailing-text",
      title: "Trailing text",
      notes: [
        'trailingText shows a unit after the value: "RWF", "%". As with leadingText, the label repeats the unit. A rate takes inputMode decimal for the decimal point; whole amounts take numeric.',
      ],
      code: source("trailing-text"),
      render: <ExampleWidth id="trailing-text" width="field"><ContributionRate /></ExampleWidth>,
    },
    {
      id: "trailing-icon",
      title: "Trailing icon",
      notes: [
        "An RSSB icon name in trailingIcon, in icon-default at the end of the box (16 at sm, 20 at md and lg). Decorative and hidden from screen readers, like the leading icon. One thing at the end: not with trailingText. A success tick takes its place while the field shows a check.",
      ],
      code: source("trailing-icon"),
      render: <ExampleWidth id="trailing-icon" width="field"><HealthFacility /></ExampleWidth>,
    },
    {
      id: "copyable",
      title: "A value to copy",
      notes: [
        "copyable on a readOnly Input adds a quiet Copy action at the end of the box, for a value typed somewhere else exactly as shown: a bank transfer reference, a USSD code like *876#. Press it: the value goes to the clipboard and the icon turns to a tick for 2 seconds. The value stays selectable as text.",
        "If the browser refuses the clipboard, \"Could not copy\" shows in the hint's place, so people can select the value instead. Only on a value people must copy; never on every read-only field.",
      ],
      a11y: 'The action is named "Copy Payment reference" (the label, through text.copy). "Copied" or "Could not copy" is announced politely; focus stays on the action.',
      code: source("copyable"),
      render: <ExampleWidth id="copyable" width="field"><BankTransferReference /></ExampleWidth>,
    },
    {
      id: "show-and-hide",
      title: "Show and Hide",
      notes: [
        'type password adds the field\'s own action at the end of the box: the word "Show", then "Hide", in text-link, as tall as the box inside its border (34, 38 and 46). A word needs no learning and translates; there is no eye icon. Press it to try: a pointer press keeps the caret where it was; from the keyboard, Tab reaches it after the input.',
      ],
      a11y: 'The button\'s name says the whole action ("Show password", then "Hide password"), with no aria-pressed. A polite status says "Your password is shown" or "hidden" after each press.',
      code: source("password-sizes"),
      render: <ExampleWidth id="show-and-hide" width="field"><PasswordSizes /></ExampleWidth>,
    },

    /* ---- Types ---- */
    {
      id: "type-text",
      title: "Text",
      notes: [
        "The default type, for names, references and anything without a keyboard of its own. Give personal data an autoComplete value (name, organization) so the browser can fill it in. IDs and amounts stay type text with inputMode numeric.",
      ],
      code: source("type-text"),
      render: <ExampleWidth id="type-text" width="field"><CompanyName /></ExampleWidth>,
    },
    {
      id: "type-email",
      title: "Email",
      notes: ["type email brings the keyboard with @ and turns off spell check, automatic capitals and autocorrect for you. autoComplete email lets the browser fill it in."],
      code: source("type-email"),
      render: <ExampleWidth id="type-email" width="field"><EmailAddress /></ExampleWidth>,
    },
    {
      id: "type-tel",
      title: "Phone",
      notes: ["type tel brings the phone keypad; autoComplete tel lets the browser fill it in. One field for any format, with the hint for numbers outside Rwanda."],
      code: source("type-tel"),
      render: <ExampleWidth id="type-tel" width="field"><PhoneNumber /></ExampleWidth>,
    },
    {
      id: "type-password",
      title: "Password",
      notes: [
        "type password hides the value and adds Show / Hide. When people create a password, say the rules in the hint and use autoComplete new-password, so the browser can suggest a strong one; for sign-in, current-password. Spell check and automatic capitals are off.",
      ],
      code: source("type-password"),
      render: <ExampleWidth id="type-password" width="field"><NewPassword /></ExampleWidth>,
    },
    {
      id: "type-url",
      title: "Website address",
      notes: ["type url brings the keyboard with / and .com. Say in the hint that the address starts with https://. Optional here, so the label ends with \"(Optional)\"."],
      code: source("type-url"),
      render: <ExampleWidth id="type-url" width="field"><CompanyWebsite /></ExampleWidth>,
    },

    /* ---- RSSB forms ---- */
    {
      id: "national-id",
      title: "National ID number",
      notes: [
        "A text field with a numeric keyboard (inputMode numeric), never type number, which drops leading zeros and changes the value on scroll. No maxLength: people paste the number with spaces, and the check counts the digits.",
        "Type 15 digits and press Tab: the format is checked when you leave a field that has a value. Add the last digit and the error clears as you type.",
      ],
      code: source("national-id"),
      render: <ExampleWidth id="national-id" width="field"><NationalIdNumber /></ExampleWidth>,
    },
    {
      id: "member-lookup",
      title: "Member ID lookup",
      notes: [
        "A field and its action in one row: the Input and the Button share one size and align on the bottom edge. The Button is beside the box, never inside it. Press Find member with an empty field, then type 8 digits.",
      ],
      code: source("member-lookup"),
      render: <ExampleWidth id="member-lookup" width="field"><FindMember /></ExampleWidth>,
    },
    {
      id: "phone-formats",
      title: "Phone numbers in any format",
      notes: [
        'People type the number the way they know it: "0788 123 456", "+250 788 123 456", or a number abroad with its country code. No fixed +250, no mask, no reformatting as they type: the service normalises the number. Members abroad and next of kin abroad need the + route.',
      ],
      code: source("phone-formats"),
      render: <ExampleWidth id="phone-formats" width="field"><PhoneNumbers /></ExampleWidth>,
    },
    {
      id: "contribution-amount",
      title: "Contribution amount in RWF",
      notes: [
        'The unit after the value with trailingText and again in the label. A numeric keyboard, never type number. The hint says the minimum and that thousands separators are fine: 25000, 25,000 and 25 000 are the same amount. The field never reformats what someone types.',
        "Type 500 and press Tab to see the error; type 25,000 and it clears.",
      ],
      code: source("contribution-amount"),
      render: <ExampleWidth id="contribution-amount" width="field"><ContributionAmount /></ExampleWidth>,
    },
    {
      id: "statement-email",
      title: "Email for statements",
      notes: [
        'An optional field ends its label with "(Optional)" and accepts an empty value. A value is checked for an @ when someone leaves the field. Type a name without an @ and press Tab.',
      ],
      code: source("statement-email"),
      render: <ExampleWidth id="statement-email" width="field"><StatementEmail /></ExampleWidth>,
    },
    {
      id: "sign-in",
      title: "Sign in",
      notes: [
        'Both fields are required, so neither shows a mark. The password gets Show / Hide on its own. Press Sign in with empty fields: each field shows its error and focus moves to the first one.',
      ],
      code: source("sign-in"),
      render: <ExampleWidth id="sign-in" width="form"><SignIn /></ExampleWidth>,
    },
    {
      id: "employer-tin",
      title: "Employer TIN",
      notes: [
        "A known-length reference: the hint says how many digits and where they are written. One digit is missing, so the error says the format, in the words of the label, and keeps the value.",
      ],
      code: source("employer-tin"),
      render: <ExampleWidth id="employer-tin" width="field"><EmployerTin /></ExampleWidth>,
    },
    {
      id: "bank-account",
      title: "Bank account number",
      notes: [
        "Account numbers are references, not quantities: inputMode numeric, spell check off, autoComplete off so the browser does not offer a card number. The hint says where to find the number and that spaces are fine. Group the bank name and account in a Fieldset when they answer one question (see Field).",
      ],
      code: source("bank-account"),
      render: <ExampleWidth id="bank-account" width="form"><BankAccountForPension /></ExampleWidth>,
    },
    {
      id: "validation",
      title: "Validation on submit",
      notes: [
        "Press Save details with empty fields: both errors appear and focus moves to the member ID. Type a member ID: its error clears as soon as it has 8 digits. Type a phone number with letters and press Tab: the format is checked when you leave a field that has a value; an empty field is only flagged on submit.",
        "The submit button stays enabled: never disable it to signal missing answers. A form with more than three fields also lists the errors in an error summary at the top and moves focus there.",
      ],
      a11y: "Field errors are not live regions: focus moves to the first field in error, which reads its label and error. The status line under the button announces the save.",
      code: source("validation"),
      render: <ExampleWidth id="validation" width="wide"><ContactDetailsForm /></ExampleWidth>,
    },
    {
      id: "error-messages",
      title: "Error messages",
      notes: [
        "One message for each mistake, written for the field: empty, too short, wrong characters, under a minimum, missing @. Each says what to do next.",
        'Not: "This field is required", "Invalid member ID", "Invalid input", "Phone number is not valid", "Amount too low!", "Please enter a valid email".',
      ],
      code: source("error-messages"),
      render: <ExampleWidth id="error-messages" width="wide"><ErrorMessages /></ExampleWidth>,
    },
    {
      id: "mobile-form",
      title: "Form on a phone",
      notes: [
        "Mobile product forms use lg (48): a bigger target, and 16px text so iOS does not zoom in on focus. The Button is lg too, and as wide as the fields. Drawn 400 wide, about a phone's width.",
      ],
      code: source("mobile-form"),
      render: <ExampleWidth id="mobile-form" width="form"><RegisterOnAPhone /></ExampleWidth>,
    },
    {
      id: "table-toolbar",
      title: "Table toolbar",
      notes: [
        'sm (36) only in a dense desktop toolbar used with a pointer, with sm Buttons beside it. Filters are optional; hideNecessity drops "(Optional)" in a toolbar, where every filter is. Never sm on a touch screen.',
      ],
      code: source("toolbar"),
      render: <ExampleWidth id="table-toolbar" width="fit"><ContributionsToolbar /></ExampleWidth>,
    },
    {
      id: "in-a-group",
      title: "In a Fieldset",
      notes: [
        'Several Inputs that answer one question sit in a Fieldset: the legend asks the question; the inputs show no mark. The group\'s hint sits under the legend and stays; its error sits under the inputs; each input draws the red edge unless it sets invalid to false (here the day and month are fine).',
      ],
      code: source("in-a-group"),
      render: <ExampleWidth id="in-a-group" width="form"><DateOfBirth /></ExampleWidth>,
    },

    /* ---- Words ---- */
    {
      id: "long-labels",
      title: "Long Kinyarwanda and French labels on a phone",
      notes: [
        "Kinyarwanda and French labels run up to half again as long as English. Drawn 400 wide at lg: labels, hints and errors wrap, \"(Optional)\" wraps with the label, and the box keeps its height. Never fix the width of text or truncate a label.",
      ],
      code: source("long-labels"),
      render: <ExampleWidth id="long-labels" width="form"><LongLabelsOnAPhone /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Show and Hide in Kinyarwanda and French",
      notes: [
        '"(Optional)", the hidden "Error:", Show / Hide, their accessible names and the status come from FieldTextProvider, one per language around the app or form; labels, hints and errors are the form\'s own strings. Both come from the translation files. Set lang on the content.',
      ],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="wide"><PasswordInKinyarwandaAndFrench /></ExampleWidth>,
    },

    /* ---- Every state ---- */
    {
      id: "states",
      title: "States",
      notes: loadSpec("input").states.map((s) => (
        <>
          <Code>{s.name}</Code>: {s.trigger} {s.behaviour}
        </>
      )),
      code: source("states"),
      render: <ExampleWidth id="states" width="wide"><InputStates /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="input"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero" width="field"><MemberIdField /></ExampleWidth>,
      }}
      usage={{
        path: "/app/profile/contact-details.tsx",
        code: usageCode,
        intro: (
          <>
            Input is built on the Field parts: copy <a href="/components/field">field.tsx</a> beside input.tsx (with icon.tsx and icon-data.ts). Import the
            Input, give it a label, and say in the hint what to type. Use it for one line of text: a member ID, a national ID, a phone number, an amount,
            an email or a password.
          </>
        ),
        guidance: [
          "Label: a noun phrase in sentence case, no colon (\"Member ID\", not \"Enter Member ID:\").",
          "Hint: the format or where to find the answer, one sentence. Prefer it to a placeholder, which disappears on typing.",
          "Mark only optional fields: without required the label ends with \"(Optional)\"; a required field shows no mark.",
          "Turn off browser bubbles with noValidate on the form, validate on submit, and pass each message to error.",
          "Never disable the submit button to signal missing answers: keep it enabled and show the errors.",
          "Group fields that answer one question (date of birth, address) in a Fieldset.",
          "Full width by default; narrow a field for a short known-length answer with a layout class on the field or its grid.",
          "Order is label, box, then the hint or the error in its place, one line under the box.",
          "Never an asterisk: \"(Optional)\" is a word, and it translates (\"(Si ngombwa)\", \"(Facultatif)\").",
          "Show errors on submit, for every field. When someone leaves a field that has a value, check its format only; never flag an empty field before submit. Once a field shows an error, check it on every change and clear it as soon as the value is right.",
          "Amounts and IDs are text fields with inputMode numeric, never type number: it drops leading zeros, adds arrows, changes the value on scroll and accepts e.",
          "A phone field has no fixed +250 prefix: it accepts any format, the hint covers numbers outside Rwanda, and the service normalises the number.",
          "The only actions inside the box are the built-in ones: Show / Hide on a password, Copy on a copyable read-only value (and Clear on the SearchField). Put any other action next to the field as a Button of the same size.",
          "A success says what the system checked (\"Matches the national ID register\"), only after a real check; never on every filled field.",
          "Read-only shows a value people can read, focus and send but not change (no fill). Disabled is for a field that does not apply yet: grey, not focusable, not sent. To let people check their answers, show a summary instead.",
          "Translate \"(Optional)\", \"Error:\" and \"Show\" by wrapping the app or form in FieldTextProvider with the words from the translation files; labels, hints and errors are your own strings from the same files.",
        ],
      }}
      examples={examples}
    />
  );
}
