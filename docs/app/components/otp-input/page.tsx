import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { AutoCheck } from "./_examples/auto-check";
import { ChangeNumber } from "./_examples/change-number";
import { ConfirmPayment } from "./_examples/confirm-payment";
import { TooManyTries } from "./_examples/disabled";
import { EmployerTwoStep } from "./_examples/employer-two-step";
import { EmptyCode } from "./_examples/empty";
import { ExpiredCode } from "./_examples/expired";
import { FilledCode } from "./_examples/filled";
import { FourDigitCode } from "./_examples/four-digits";
import { VerificationCode } from "./_examples/hero";
import { CodeUnderHeading } from "./_examples/hidden-label";
import { PensionStatementOnPhone } from "./_examples/mobile";
import { PasteCode } from "./_examples/paste";
import { RecoveryCode } from "./_examples/recovery-code";
import { ResendCode } from "./_examples/resend";
import { ResetPassword } from "./_examples/reset-password";
import { SignInWithPhone } from "./_examples/sign-in";
import { CodeSizes } from "./_examples/sizes";
import { CodeInFrench } from "./_examples/translated";
import { TypingCode } from "./_examples/typing";
import { CodeByUssd } from "./_examples/ussd";
import { VerifyNewPhone } from "./_examples/verify-new-phone";
import { CheckingCode } from "./_examples/verifying";
import { WrongCode } from "./_examples/wrong-code";
import "./states.css";

export const metadata: Metadata = { title: "OTP input" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "otp-input", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { OtpInput, OtpResend } from "@/components/ui/otp-input";

export function SignInCode({ check, resend }: { check: (code: string) => Promise<boolean>; resend: () => Promise<void> }) {
  const field = React.useRef<HTMLInputElement>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);

  // Runs when the last digit arrives (typed or filled in from the SMS) and when Verify code is pressed.
  async function verify(value: string) {
    if (verifying) return;
    if (value.length < 6) {
      setError("Enter all 6 digits of the code");
      field.current?.focus();
      return;
    }
    setVerifying(true);
    const ok = await check(value);
    setVerifying(false);
    if (!ok) {
      setError("The code is not correct. Check the SMS and try again");
      field.current?.focus();
    }
  }

  return (
    <form noValidate className="grid gap-24" onSubmit={(event) => { event.preventDefault(); verify(code); }}>
      <OtpInput
        ref={field}
        label="Verification code"
        hint="Enter the 6-digit code we sent to the number ending 4512"
        hintAction={<a href="/sign-in" className="rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring">Change number</a>}
        name="code"
        value={code}
        onValueChange={(value) => { setCode(value); setError(undefined); }}
        onComplete={verify}
        verifying={verifying}
        error={error}
        resend={<OtpResend wait={45} onResend={resend} />}
      />
      <div className="flex">
        <Button type="submit" size="lg" loading={verifying}>Verify code</Button>
      </div>
    </form>
  );
}`;

/* The other exports of otp-input.tsx: one row each. */
const PARTS: { name: string; kind: string; what: string }[] = [
  {
    name: "OtpResend",
    kind: "component",
    what: 'For the resend slot. "You can ask for a new code in 0:45" while the wait runs, then a tertiary Button "Send a new code" at the field\'s size. Props: wait (seconds, default 60), onResend (returns a promise: the Button loads until it settles; then the field is emptied and focused and the wait starts again), plus div attributes.',
  },
  {
    name: "FieldTextProvider (field.tsx)",
    kind: "component",
    what: "Sets the words of every form control, the code field's among them: verifying, resendWait ({time} is replaced by 0:45), resendInOneMinute, resendInThirtySeconds, resendReady, resendAction, resendSent, and the hidden \"Error:\" (errorPrefix). Unset words stay English (defaultFieldText).",
  },
  { name: "OtpInputSize", kind: "type", what: '"md" | "lg": cells 40 or 48, the Button heights.' },
  { name: "OtpCharset", kind: "type", what: '"numeric" | "alphanumeric".' },
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of otp-input.tsx"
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

const ERRORS: { when: string; write: string; avoid: string }[] = [
  { when: "Wrong code", write: "The code is not correct. Check the SMS and try again", avoid: "Invalid OTP" },
  { when: "Code expired", write: "The code has expired. Send a new code", avoid: "OTP expired" },
  { when: "Verify pressed too early", write: "Enter all 6 digits of the code", avoid: "This field is required" },
  { when: "Too many tries", write: "You entered a wrong code 5 times. For your safety, you can try again in 15 minutes.", avoid: "Account locked" },
];

function ErrorWords() {
  return (
    <DocTable
      caption="Error messages for a code"
      columns={[
        { label: "When", width: "24%" },
        { label: "Write", width: "46%" },
        { label: "Not", width: "30%" },
      ]}
      rows={ERRORS.map((e) => ({
        key: e.when,
        cells: [<CellText key="w">{e.when}</CellText>, <CellText key="g">{e.write}</CellText>, <CellText key="a">{e.avoid}</CellText>],
      }))}
    />
  );
}

export default function OtpInputPage() {
  const examples: ComponentExample[] = [
    /* ---- States ---- */
    {
      id: "empty",
      title: "Empty",
      notes: [
        'One cell per digit, 6 drawn 3 + 3 so the code is easy to compare with the SMS. The label says what the code is ("Verification code", not "OTP") and the hint, under the cells, says where it went. A code field never shows "(Optional)".',
      ],
      a11y: 'The cells are drawn over one real input. A screen reader hears one field: "Verification code, edit text, Enter the 6-digit code we sent to the number ending 4512".',
      code: source("empty"),
      render: <ExampleWidth id="empty" width="fit"><EmptyCode /></ExampleWidth>,
    },
    {
      id: "typing",
      title: "Typing",
      notes: [
        "Digits fill the cells left to right. The cell that takes the next digit shows the focus look: a primary edge, the focus ring and a caret bar. Backspace removes the last digit; a press on any cell puts the caret at the end, so the next digit always goes in the next empty cell.",
        "The picture draws the focus look statically; press in the field to type.",
      ],
      code: source("typing"),
      render: (
        <ExampleWidth id="typing">
          <div data-force-otp="focus">
            <TypingCode />
          </div>
        </ExampleWidth>
      ),
    },
    {
      id: "filled",
      title: "Filled",
      notes: ["Every cell holds a digit. When the last digit arrives, onComplete runs once: that is where the check starts (see Checked as the last digit arrives). There is no success colour: what happens next shows the code was right."],
      code: source("filled"),
      render: <ExampleWidth id="filled" width="fit"><FilledCode /></ExampleWidth>,
    },
    {
      id: "verifying",
      title: "Verifying",
      notes: [
        "While the code is checked, verifying turns the cells busy (a quiet fill and faded digits) and read-only, so the code cannot be typed over, and the Verify code button shows loading. Focus stays in the field.",
      ],
      a11y: '"Checking the code" is announced in a polite status when the check starts. The Button sets aria-busy; neither is disabled.',
      code: source("verifying"),
      render: <ExampleWidth id="verifying" width="fit"><CheckingCode /></ExampleWidth>,
    },
    {
      id: "wrong-code",
      title: "Wrong code",
      notes: [
        "The error sits under the cells, in place of the hint. Every cell turns red-edged and the digits stay, so one wrong digit can be fixed with Backspace. Say what to do: check the SMS and try again.",
      ],
      a11y: 'The input gets aria-invalid and aria-describedby names the error: "Error: The code is not correct. Check the SMS and try again". An error that arrives after a check, while focus is in the field, is also announced, since a changed description is not read on its own.',
      code: source("wrong-code"),
      render: <ExampleWidth id="wrong-code" width="fit"><WrongCode /></ExampleWidth>,
    },
    {
      id: "expired",
      title: "Expired code",
      notes: [
        'An expired code is an error that names the way out: "The code has expired. Send a new code". The resend part shows the Send a new code button at once (wait 0). Pressing it sends a new code, empties the cells, puts focus back in the field and starts the wait again.',
      ],
      code: source("expired"),
      // The messages a code field shows, after the last error state.
      render: (
        <ExampleWidth id="expired" width="full">
          <div className="grid gap-24">
            <ExampleWidth id="expired-code">
              <ExpiredCode />
            </ExampleWidth>
            <ErrorWords />
          </div>
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled after too many tries",
      notes: [
        "Only when no code can be typed now, such as after too many wrong codes. The hint says why and when to try again; the cells turn bg-subtle with faded edges, and the field cannot be focused or sent. Leave out the resend part while it is locked.",
      ],
      code: source("disabled"),
      render: <ExampleWidth id="disabled" width="fit"><TooManyTries /></ExampleWidth>,
    },

    /* ---- Lengths ---- */
    {
      id: "four-digits",
      title: "4-digit code",
      notes: ["length sets the number of cells: 4, 5, 6 (the default) or 8. 4 and 5 stay one group. Say the length in the hint, and use the length the service sends."],
      code: source("four-digits"),
      render: <ExampleWidth id="four-digits" width="fit"><FourDigitCode /></ExampleWidth>,
    },
    {
      id: "recovery-code",
      title: "8 characters, letters and digits",
      notes: [
        'charset alphanumeric takes letters and digits and brings the full keyboard; 8 characters are drawn 4 + 4. Here a two-step recovery code at md, for a desktop screen. There is no dash between the groups: it would be read and copied.',
      ],
      code: source("recovery-code"),
      render: <ExampleWidth id="recovery-code" width="fit"><RecoveryCode /></ExampleWidth>,
    },

    /* ---- Sizes ---- */
    {
      id: "sizes",
      title: "Sizes beside a Button",
      notes: [
        "Two sizes, the control heights: md cells are 40, as an md Button; lg cells are 48, as an lg Button, and are the default because codes are mostly typed on phones. There is no sm: a code is never typed in a dense table.",
        "Six lg cells take 336 wide. On a narrower screen the cells shrink evenly, never below 40, and the row never wraps.",
      ],
      code: source("sizes"),
      render: <ExampleWidth id="sizes" width="fit"><CodeSizes /></ExampleWidth>,
    },

    /* ---- Slots ---- */
    {
      id: "change-number",
      title: "Change number beside the hint",
      notes: [
        'hintAction puts a link right after the hint, for a person who sees the code went to the wrong number. Show the number as the person typed it. The link goes back to the step where the number is entered.',
      ],
      a11y: "The link is outside the hint's text, so the field's description stays the hint alone; Tab reaches the link before the field.",
      code: source("change-number"),
      render: <ExampleWidth id="change-number" width="fit"><ChangeNumber /></ExampleWidth>,
    },
    {
      id: "resend",
      title: "Resend countdown",
      notes: [
        'OtpResend goes in the resend slot under the cells. While the wait runs it says, in words, when a new code can be asked for: "You can ask for a new code in 0:45". Then it shows a tertiary Button, "Send a new code", at the field\'s size. There is never a disabled button with an unexplained wait.',
      ],
      a11y: 'The countdown updates every second on screen, but a polite status speaks only at 1 minute, at 30 seconds and at the end ("You can ask for a new code now"), never every second. After a new code is sent, "We sent you a new code" is announced and focus moves to the empty field.',
      code: source("resend"),
      render: <ExampleWidth id="resend" width="fit"><ResendCode /></ExampleWidth>,
    },
    {
      id: "hidden-label",
      title: "Hidden label under a heading",
      notes: [
        "hideLabel keeps the label for screen readers only, for a screen whose heading right above already says what the code is. The hint stays visible. Everywhere else the label shows.",
      ],
      code: source("hidden-label"),
      render: <ExampleWidth id="hidden-label" width="fit"><CodeUnderHeading /></ExampleWidth>,
    },

    /* ---- Behaviour ---- */
    {
      id: "auto-check",
      title: "Checked as the last digit arrives",
      notes: [
        "Type a code: as the sixth digit arrives, onComplete starts the check, the cells turn busy and the button loads. 246810 is accepted here; any other code shows the error, keeps the digits and keeps focus in the field. Change a digit and the check runs again.",
        "The Verify code button stays: for someone who wants to look before sending, after an error, and when an incomplete code is sent, which shows \"Enter all 6 digits of the code\".",
      ],
      code: source("auto-check"),
      render: <ExampleWidth id="auto-check" width="fit"><AutoCheck /></ExampleWidth>,
    },
    {
      id: "paste-and-autofill",
      title: "Paste and SMS autofill",
      notes: [
        'Copy the whole message and paste it in the field: the digits fill the cells, and spaces, dashes and words around the code are dropped. On a phone, autoComplete one-time-code lets the keyboard offer the code from the SMS; one tap fills every cell and runs onComplete.',
      ],
      a11y: "One input is what makes paste, SMS autofill and password managers work; a row of six inputs breaks all three. The number keyboard comes from inputMode numeric with type text: never type number, which drops a leading 0.",
      code: source("paste"),
      render: <ExampleWidth id="paste-and-autofill" width="fit"><PasteCode /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Translated",
      notes: [
        'The label, hint and errors are the product\'s own strings. The countdown, Send a new code, the announcements and the hidden "Error:" come from the one FieldTextProvider that translates every form control, from the translation files. Long hints wrap; the cells keep their size.',
      ],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="fit"><CodeInFrench /></ExampleWidth>,
    },

    /* ---- RSSB scenarios ---- */
    {
      id: "sign-in",
      title: "Sign in with your phone",
      notes: [
        "A member signs in with a code sent to the phone on their RSSB account: the number shows only its last 4 digits, Change number goes back, and the wait for a new code is 45 seconds. 246810 signs in here.",
      ],
      code: source("sign-in"),
      render: <ExampleWidth id="sign-in" width="fit"><SignInWithPhone /></ExampleWidth>,
    },
    {
      id: "confirm-payment",
      title: "Confirm a payment of 45,000 RWF",
      notes: [
        "A payment is confirmed with a code. The amount and the account are shown above the field and repeated in the hint, so the person knows what the code approves. The label names the code (Payment code) and the button repeats the action (Confirm payment).",
      ],
      code: source("confirm-payment"),
      render: <ExampleWidth id="confirm-payment" width="form"><ConfirmPayment /></ExampleWidth>,
    },
    {
      id: "verify-new-phone",
      title: "Verify a new phone number",
      notes: [
        "Two steps. Enter a number and press Send code; the code field opens with focus and the hint shows the number as it was typed. Change number goes back to the number, with focus in it. 246810 confirms the number here.",
      ],
      code: source("verify-new-phone"),
      render: <ExampleWidth id="verify-new-phone" width="fit"><VerifyNewPhone /></ExampleWidth>,
    },
    {
      id: "reset-password",
      title: "Reset a password",
      notes: [
        "The code proves the phone is the member's; once it is accepted, the new password field opens with focus. The code step's button says Continue, as there is one more step. 246810 is accepted here.",
      ],
      code: source("reset-password"),
      render: <ExampleWidth id="reset-password" width="fit"><ResetPassword /></ExampleWidth>,
    },
    {
      id: "employer-two-step",
      title: "Employer admin two-step verification",
      notes: [
        "An employer administrator on a desktop: md cells beside an md button. The hintAction switches to an 8-character recovery code when the phone is not at hand, and back. 246810, or the recovery code 7KQ2M9XA, signs in here.",
      ],
      code: source("employer-two-step"),
      render: <ExampleWidth id="employer-two-step" width="form"><EmployerTwoStep /></ExampleWidth>,
    },
    {
      id: "mobile-layout",
      title: "On a phone",
      notes: [
        "Drawn 400 wide, about a phone's width. lg cells (48) and an lg button across the width, the main action of the screen. The hint wraps; six cells and their gaps take 336 and fit a 360 phone with 12 margins.",
      ],
      code: source("mobile"),
      // A phone's screen: the example inside a frame with the page fill, 400 wide.
      render: (
        <ExampleWidth id="mobile-layout" width="form">
          <div className="rounded-xl border border-default bg-page p-16">
            <PensionStatementOnPhone />
          </div>
        </ExampleWidth>
      ),
    },
    {
      id: "ussd",
      title: "Code by USSD",
      notes: [
        "For members without a smartphone or mobile data, the code can come from a USSD menu. The hint gives the code to dial in caption-bold, never colour alone.",
      ],
      code: source("ussd"),
      render: <ExampleWidth id="ussd" width="fit"><CodeByUssd /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="otp-input"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero" width="fit"><VerificationCode /></ExampleWidth>,
      }}
      usage={{
        path: "/app/sign-in/code.tsx",
        code: usageCode,
        intro: (
          <>
            OtpInput is built on the Field parts: copy <a href="/components/field">field.tsx</a> and button.tsx beside otp-input.tsx (with icon.tsx and
            icon-data.ts). Use it for a one-time code sent by SMS or got from a USSD menu: signing in, confirming a payment or a new phone number,
            resetting a password. Start the check in <Code>onComplete</Code>, keep a Verify button, and put an <Code>OtpResend</Code> in the{" "}
            <Code>resend</Code> slot.
          </>
        ),
        guidance: [
          'Label: what the code is, in sentence case ("Verification code", "Payment code"). Never "OTP": spell the term out.',
          'Hint: where the code went, with the length: "Enter the 6-digit code we sent to the number ending 4512". Show only the last 4 digits of a number on the account; show a number the person just typed as they typed it.',
          "Give a way out beside the hint when the code may have gone to the wrong place: hintAction with a Change number link.",
          "Start the check in onComplete, when the last digit arrives, and keep a visible Verify button (type submit, the same size as the cells, loading while it runs). Never disable the button to wait for a full code: show \"Enter all 6 digits of the code\" instead.",
          "While checking, set verifying on the field and loading on the button. On a wrong code, set the error, keep the digits and keep focus in the field; clear the error as soon as the code changes.",
          "Errors say what to do: \"The code is not correct. Check the SMS and try again\", \"The code has expired. Send a new code\". Never \"Invalid OTP\".",
          "Put an OtpResend in the resend slot. Ask for a wait that matches the service (45 or 60 seconds); the countdown is said in words and announced at 1 minute, 30 seconds and the end only.",
          "Use lg (48, the default) on phones beside an lg button, and md (40) on desktop screens beside an md button.",
          "Default length is 6 digits. Use the length and the characters the RSSB service actually sends; 8 characters with letters (a recovery code) take charset alphanumeric.",
          "Offer the USSD route in the hint where the service supports it, for members without a smartphone.",
          "Never mask the code, never split it into separate inputs, never put a placeholder in the cells, and never use type number.",
          "Disable the field only when no code can be typed now (too many tries), with the reason and the time to try again in the hint.",
          "Words come from the translation files: the label, hint and errors are your strings; the countdown, resend, checking and \"Error:\" words come from one FieldTextProvider per language, with the words of every other form control.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
