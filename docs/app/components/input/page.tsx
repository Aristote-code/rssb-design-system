import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, loadSpec, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { Code } from "@/components/docs/Typography";
import { BankAccountForPension } from "./_examples/bank-account";
import { ContributionAmount } from "./_examples/contribution-amount";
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

/* Preview frames: half the column for one field or a short form, the full column for rows and
   grids, and 400 wide (about a phone) for mobile forms. */
const half = (id: string, node: ReactNode) => (
  <div className="grid w-full sm:grid-cols-2" data-example={id}>
    <div className="min-w-0">{node}</div>
  </div>
);
const full = (id: string, node: ReactNode) => (
  <div className="w-full" data-example={id}>
    {node}
  </div>
);
const phone = (id: string, node: ReactNode) => (
  <div className="w-full max-w-measure-narrow" data-example={id}>
    {node}
  </div>
);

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
        'The empty field: a label above the box, 8 apart, and "(required)" in words after the label. The label is the question as a noun phrase in sentence case, with no colon and no "Enter". There is no placeholder: it would disappear as soon as someone types.',
      ],
      code: source("empty"),
      render: half("default", <FullName />),
    },
    {
      id: "filled",
      title: "Filled",
      notes: ["The same field with a value: the value in text-primary at full contrast, the edge unchanged. Nothing marks a value as right; only a wrong one gets a state."],
      code: source("filled"),
      render: half("filled", <FilledFullName />),
    },
    {
      id: "with-hint",
      title: "With a hint",
      notes: [
        "One sentence under the label, 4 below it: the format, or where to find the answer. The hint stays while someone types and while an error shows, so it does the job people often give a placeholder.",
      ],
      a11y: "The hint is linked with aria-describedby, so it is read after the label when the field gets focus.",
      code: source("hint"),
      render: half("with-hint", <MemberId />),
    },
    {
      id: "required-and-optional",
      title: "Required and optional",
      notes: [
        'required adds "(required)" and sets required and aria-required; leave it off and the label says "(optional)". Both in words, never an asterisk or colour alone. Ask only for what the service needs, so optional fields stay rare.',
      ],
      a11y: '"(required)" is hidden from screen readers, because required and aria-required already announce it; "(optional)" is read as part of the label.',
      code: source("required-optional"),
      render: half("required-and-optional", <NameAndEmail />),
    },

    /* ---- Sizes ---- */
    {
      id: "small",
      title: "Small",
      notes: [sizeNote("sm", "The Show / Hide action in caption-medium. Every size: a 1px border-strong edge, radius-md (8), content 12 from the edge, 8 between an icon or affix and the value.")],
      code: source("size-sm"),
      render: half("small", <MemberIdSmall />),
    },
    {
      id: "medium",
      title: "Medium",
      notes: [sizeNote("md", "The Show / Hide action in content-accent. Leave size off for md.")],
      code: source("size-md"),
      render: half("medium", <MemberIdMedium />),
    },
    {
      id: "large",
      title: "Large",
      notes: [sizeNote("lg", "The Show / Hide action in content-accent. The label, hint and error keep the same caption-medium text at every size.")],
      code: source("size-lg"),
      render: half("large", <MemberIdLarge />),
    },
    {
      id: "sizes-with-buttons",
      title: "Sizes next to buttons",
      notes: [
        "Input sizes are the Button heights, 36, 40 and 48, so an Input and the Button beside it share one size prop and line up. Align the row on the bottom edge (items-end): the label, hint and error sit above the box, so the boxes and buttons share top and bottom.",
      ],
      code: source("sizes-with-buttons"),
      render: full("sizes-with-buttons", <FindMemberRows />),
    },

    /* ---- States ---- */
    {
      id: "hover-and-focus",
      title: "Hover and focus",
      notes: [
        "Hover turns the edge border-primary. Focus, from a click or the keyboard, adds the focus ring: 2px border-focus, 2px outside the box. With an error the edge stays border-error on hover and focus, and the ring still shows. Drawn statically here; in use the box follows the pointer and keyboard on its own.",
      ],
      code: source("hover-focus"),
      render: full("hover-and-focus", <HoverAndFocus />),
    },
    {
      id: "error",
      title: "Error",
      notes: [
        "The error sits under the hint and above the box, where the on-screen keyboard cannot hide it: the status-error icon, the message in text-error and a red edge on the box. What the person typed stays in the box.",
        'Say what went wrong and how to fix it, in the words of the label. Never "Invalid", "This field is required", "Please" or "Sorry".',
      ],
      a11y: 'The input gets aria-invalid, and aria-describedby lists the error first, then the hint, so a screen reader reads "Error: Enter all 16 digits of your national ID" when the field gets focus.',
      code: source("with-error"),
      render: half("error", <NationalIdWithError />),
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: [
        "Only for a field that does not apply yet, with the reason in the hint. The box turns bg-subtle and the value text-neutral-disabled; the label and hint keep their colours so people can still read them. A disabled field cannot be focused and is not sent. Often it is better to show the field only when it applies.",
      ],
      code: source("disabled"),
      render: half("disabled", <MobileMoneyNumber />),
    },
    {
      id: "read-only",
      title: "Read-only",
      notes: [
        'Shown and sent with the form, but not editable: no fill, a border-default edge, the value at full contrast, still focusable. It is not an answer the person gives, so the label shows neither "(required)" nor "(optional)". Say in the hint how to change it. To let people check answers before sending, show a summary of labels and values instead.',
      ],
      code: source("read-only"),
      render: half("read-only", <ReadOnlyMemberId />),
    },

    /* ---- Slots ---- */
    {
      id: "leading-icon",
      title: "Leading icon",
      notes: [
        "An RSSB icon name in leadingIcon, in icon-default before the value. It is decorative and hidden from screen readers; the label carries the meaning. Most fields need none: add one only where it helps people recognise the field at a glance.",
      ],
      code: source("leading-icon"),
      render: half("leading-icon", <MemberIdWithIcon />),
    },
    {
      id: "leading-icon-sizes",
      title: "Leading icon at each size",
      notes: ["The icon is 16 at sm and 20 at md and lg, as in Button, always 8 from the value. A disabled field draws it in text-neutral-disabled."],
      code: source("leading-icon-sizes"),
      render: half("leading-icon-sizes", <EmployerNameSizes />),
    },
    {
      id: "leading-text",
      title: "Leading text",
      notes: [
        'leadingText shows a short fixed text before the value, in text-muted. Screen readers do not read it, so the label says it too: "Gross monthly salary in RWF". Never a fixed country code on a phone number.',
      ],
      code: source("leading-text"),
      render: half("leading-text", <GrossSalary />),
    },
    {
      id: "trailing-text",
      title: "Trailing text",
      notes: [
        'trailingText shows a unit after the value: "RWF", "%". As with leadingText, the label repeats the unit. A rate takes inputMode decimal for the decimal point; whole amounts take numeric.',
      ],
      code: source("trailing-text"),
      render: half("trailing-text", <ContributionRate />),
    },
    {
      id: "show-and-hide",
      title: "Show and Hide",
      notes: [
        'type password adds the field\'s own action at the end of the box: the word "Show", then "Hide", in text-link, as tall as the box inside its border (34, 38 and 46). A word needs no learning and translates; there is no eye icon. Press it to try: a pointer press keeps the caret where it was; from the keyboard, Tab reaches it after the input.',
      ],
      a11y: 'The button\'s name says the whole action ("Show password", then "Hide password"), with no aria-pressed. A polite status says "Your password is shown" or "hidden" after each press.',
      code: source("password-sizes"),
      render: half("show-and-hide", <PasswordSizes />),
    },

    /* ---- Types ---- */
    {
      id: "type-text",
      title: "Text",
      notes: [
        "The default type, for names, references and anything without a keyboard of its own. Give personal data an autoComplete value (name, organization) so the browser can fill it in. IDs and amounts stay type text with inputMode numeric.",
      ],
      code: source("type-text"),
      render: half("type-text", <CompanyName />),
    },
    {
      id: "type-email",
      title: "Email",
      notes: ["type email brings the keyboard with @ and turns off spell check, automatic capitals and autocorrect for you. autoComplete email lets the browser fill it in."],
      code: source("type-email"),
      render: half("type-email", <EmailAddress />),
    },
    {
      id: "type-tel",
      title: "Phone",
      notes: ["type tel brings the phone keypad; autoComplete tel lets the browser fill it in. One field for any format, with the hint for numbers outside Rwanda."],
      code: source("type-tel"),
      render: half("type-tel", <PhoneNumber />),
    },
    {
      id: "type-password",
      title: "Password",
      notes: [
        "type password hides the value and adds Show / Hide. When people create a password, say the rules in the hint and use autoComplete new-password, so the browser can suggest a strong one; for sign-in, current-password. Spell check and automatic capitals are off.",
      ],
      code: source("type-password"),
      render: half("type-password", <NewPassword />),
    },
    {
      id: "type-url",
      title: "Website address",
      notes: ["type url brings the keyboard with / and .com. Say in the hint that the address starts with https://. Optional here, so the label says \"(optional)\"."],
      code: source("type-url"),
      render: half("type-url", <CompanyWebsite />),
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
      render: half("national-id", <NationalIdNumber />),
    },
    {
      id: "member-lookup",
      title: "Member ID lookup",
      notes: [
        "A field and its action in one row: the Input and the Button share one size and align on the bottom edge. The Button is beside the box, never inside it. Press Find member with an empty field, then type 8 digits.",
      ],
      code: source("member-lookup"),
      render: half("member-lookup", <FindMember />),
    },
    {
      id: "phone-formats",
      title: "Phone numbers in any format",
      notes: [
        'People type the number the way they know it: "0788 123 456", "+250 788 123 456", or a number abroad with its country code. No fixed +250, no mask, no reformatting as they type: the service normalises the number. Members abroad and next of kin abroad need the + route.',
      ],
      code: source("phone-formats"),
      render: half("phone-formats", <PhoneNumbers />),
    },
    {
      id: "contribution-amount",
      title: "Contribution amount in RWF",
      notes: [
        'The unit after the value with trailingText and again in the label. A numeric keyboard, never type number. The hint says the minimum and that thousands separators are fine: 25000, 25,000 and 25 000 are the same amount. The field never reformats what someone types.',
        "Type 500 and press Tab to see the error; type 25,000 and it clears.",
      ],
      code: source("contribution-amount"),
      render: half("contribution-amount", <ContributionAmount />),
    },
    {
      id: "statement-email",
      title: "Email for statements",
      notes: [
        'An optional field says "(optional)" and accepts an empty value. A value is checked for an @ when someone leaves the field. Type a name without an @ and press Tab.',
      ],
      code: source("statement-email"),
      render: half("statement-email", <StatementEmail />),
    },
    {
      id: "sign-in",
      title: "Sign in",
      notes: [
        'Sign-in is the one form where hideNecessity drops "(required)": both fields are obviously needed. The password gets Show / Hide on its own. Press Sign in with empty fields: each field shows its error and focus moves to the first one.',
      ],
      code: source("sign-in"),
      render: half("sign-in", <SignIn />),
    },
    {
      id: "employer-tin",
      title: "Employer TIN",
      notes: [
        "A known-length reference: the hint says how many digits and where they are written. One digit is missing, so the error says the format, in the words of the label, and keeps the value.",
      ],
      code: source("employer-tin"),
      render: half("employer-tin", <EmployerTin />),
    },
    {
      id: "bank-account",
      title: "Bank account number",
      notes: [
        "Account numbers are references, not quantities: inputMode numeric, spell check off, autoComplete off so the browser does not offer a card number. The hint says where to find the number and that spaces are fine. Group the bank name and account in a Fieldset when they answer one question (see Field).",
      ],
      code: source("bank-account"),
      render: half("bank-account", <BankAccountForPension />),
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
      render: full("validation", <ContactDetailsForm />),
    },
    {
      id: "error-messages",
      title: "Error messages",
      notes: [
        "One message for each mistake, written for the field: empty, too short, wrong characters, under a minimum, missing @. Each says what to do next.",
        'Not: "This field is required", "Invalid member ID", "Invalid input", "Phone number is not valid", "Amount too low!", "Please enter a valid email".',
      ],
      code: source("error-messages"),
      render: full("error-messages", <ErrorMessages />),
    },
    {
      id: "mobile-form",
      title: "Form on a phone",
      notes: [
        "Mobile product forms use lg (48): a bigger target, and 16px text so iOS does not zoom in on focus. The Button is lg too, and as wide as the fields. Drawn 400 wide, about a phone's width.",
      ],
      code: source("mobile-form"),
      render: phone("mobile-form", <RegisterOnAPhone />),
    },
    {
      id: "table-toolbar",
      title: "Table toolbar",
      notes: [
        'sm (36) only in a dense desktop toolbar used with a pointer, with sm Buttons beside it. Filters are optional, so the labels say "(optional)". Never sm on a touch screen.',
      ],
      code: source("toolbar"),
      render: full("table-toolbar", <ContributionsToolbar />),
    },
    {
      id: "in-a-group",
      title: "In a Fieldset",
      notes: [
        'Several Inputs that answer one question sit in a Fieldset: the legend asks the question and carries "(required)"; the inputs show neither word. The group\'s error sits under its hint; each input draws the red edge unless it sets invalid to false (here the day and month are fine).',
      ],
      code: source("in-a-group"),
      render: half("in-a-group", <DateOfBirth />),
    },

    /* ---- Words ---- */
    {
      id: "long-labels",
      title: "Long Kinyarwanda and French labels on a phone",
      notes: [
        "Kinyarwanda and French labels run up to half again as long as English. Drawn 400 wide at lg: labels, hints and errors wrap, the necessity word wraps with the label, and the box keeps its height. Never fix the width of text or truncate a label.",
      ],
      code: source("long-labels"),
      render: phone("long-labels", <LongLabelsOnAPhone />),
    },
    {
      id: "translated",
      title: "Show and Hide in Kinyarwanda and French",
      notes: [
        '"(required)", "(optional)", the hidden "Error:", Show / Hide, their accessible names and the status come from FieldTextProvider, one per language around the app or form; labels, hints and errors are the form\'s own strings. Both come from the translation files. Set lang on the content.',
      ],
      code: source("translated"),
      render: full("translated", <PasswordInKinyarwandaAndFrench />),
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
      render: full("states", <InputStates />),
    },
  ];

  return (
    <ComponentDocPage
      id="input"
      hero={{
        code: source("hero"),
        render: half("hero", <MemberIdField />),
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
          "Mark every field: required shows \"(required)\"; without it the label says \"(optional)\".",
          "Turn off browser bubbles with noValidate on the form, validate on submit, and pass each message to error.",
          "Never disable the submit button to signal missing answers: keep it enabled and show the errors.",
          "Group fields that answer one question (date of birth, address) in a Fieldset.",
          "Full width by default; narrow a field for a short known-length answer with a layout class on the field or its grid.",
          "The hint and the error sit above the box (label, hint, error, field: the GOV.UK order): on a phone the keyboard and the autofill bar cover what is under a focused field.",
          "Write \"(required)\" or \"(optional)\" in words, never an asterisk: the word translates (\"(birakenewe)\", \"(obligatoire)\"). Only sign-in forms leave it out.",
          "Show errors on submit, for every field. When someone leaves a field that has a value, check its format only; never flag an empty field before submit. Once a field shows an error, check it on every change and clear it as soon as the value is right.",
          "Amounts and IDs are text fields with inputMode numeric, never type number: it drops leading zeros, adds arrows, changes the value on scroll and accepts e.",
          "A phone field has no fixed +250 prefix: it accepts any format, the hint covers numbers outside Rwanda, and the service normalises the number.",
          "Nothing goes inside the box except the built-in Show / Hide on a password (and Clear on the SearchField). Put any other action next to the field as a Button of the same size.",
          "Read-only shows a value people can read, focus and send but not change (no fill). Disabled is for a field that does not apply yet: grey, not focusable, not sent. To let people check their answers, show a summary instead.",
          "Translate \"(required)\", \"Error:\" and \"Show\" by wrapping the app or form in FieldTextProvider with the words from the translation files; labels, hints and errors are your own strings from the same files.",
        ],
      }}
      examples={examples}
    />
  );
}
