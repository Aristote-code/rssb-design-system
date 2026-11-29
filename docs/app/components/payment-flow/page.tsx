import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { PayContributions } from "./_examples/desktop";
import { EjoHezaTopUpPhone } from "./_examples/phone";
import { PaymentBankPending, PaymentDeclined, PaymentLoading, PaymentNoAccess, PaymentNothingDue } from "./_examples/states";

export const metadata: Metadata = { title: "Payment flow" };

const ID = "payment-flow";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Payment flow",
  purpose: "Someone pays RSSB with mobile money or a bank: an employer's contributions, a penalty, an Ejo Heza saving. Review, wait for the phone, get the receipt.",
  layout: { code: "L5", name: "Form or wizard", anchor: "l5-form" },
  examples: [
    {
      id: "employer",
      title: "Employer: paying contributions at 1280",
      notes: [
        "What is owed comes first, line by line, with the total (SummaryTotal). How to pay is a choice of two cards; the phone number is a follow-up of Mobile money. Pay repeats the amount.",
        "Press Pay: the waiting Modal cannot be closed by a click outside, says what to do on the phone and how to find the request. After the phone approves, the page becomes the receipt.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="employer" width="full">
          <Screen id="payment-desktop" variant="employer" current="payments">
            <PayContributions />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "member-phone",
      title: "Member: saving in Ejo Heza at 390",
      notes: ["The amount and the number at lg (touch), the total with the government's top-up, and Pay with the amount in the sticky footer."],
      code: src("phone"),
      render: (
        <ExampleWidth id="member-phone" width="form">
          <Phone id="payment-phone" variant="member" current="payments">
            <EjoHezaTopUpPhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/payment-number-input", check: "lint", text: <>Don&apos;t take an amount in an Input with <Code>type=&quot;number&quot;</Code> or a phone number in a plain Input: AmountInput and PhoneInput (they format, keep the country code and never block typing).</> },
    { rule: "pattern/payment-vague-button", check: "lint", text: <>Don&apos;t label the button &quot;Pay&quot;, &quot;Submit&quot; or &quot;Continue&quot;: it repeats the amount (&quot;Pay RWF 2,184,000&quot;).</> },
    { rule: "pattern/payment-no-breakdown", check: "review", text: <>Don&apos;t show only a total: the SummaryTotal lists what makes it up (each scheme, the penalty) before the person pays.</> },
    { rule: "pattern/payment-closable-wait", check: "lint", text: <>Don&apos;t let the waiting Modal close on a click outside or Escape: <Code>dismissible=&#123;false&#125;</Code>, with Cancel payment as the only way out.</> },
    { rule: "pattern/payment-silent-wait", check: "review", text: <>Don&apos;t leave the person staring at a spinner: say where the request went, what to do on the phone and how to find it if it did not arrive.</> },
    { rule: "pattern/payment-toast-receipt", check: "review", text: <>Don&apos;t end with a Toast: the receipt is a Confirmation with the amount as the title, the reference, the date and Download receipt.</> },
    { rule: "pattern/payment-double-pay", check: "render", text: <>Don&apos;t let Pay be pressed twice: once the request is sent the page waits in the Modal, and coming back shows the payment, not the form again.</> },
    { rule: "pattern/payment-method-select", check: "review", text: <>Don&apos;t hide how to pay in a Select: two or three CardSelectable options with an icon and what each means (approve on your phone, takes 2 working days).</> },
    { rule: "pattern/payment-blame-error", check: "review", text: <>Don&apos;t report a failure without saying whether money was taken: &quot;No money was taken&quot;, then why and Try again.</> },
    { rule: "pattern/payment-red-cancel", check: "lint", text: <>Don&apos;t make Cancel payment red: it is outline; nothing is destroyed by not paying.</> },
    { rule: "pattern/payment-amount-format", check: "review", text: <>Don&apos;t write amounts as &quot;2184000&quot; or &quot;2.184.000 Frw&quot;: &quot;RWF 2,184,000&quot; in English, the separators of the language elsewhere.</> },
    { rule: "pattern/payment-wizard", check: "review", text: <>Don&apos;t split a payment into a Stepper of steps: the bill, the method and Pay fit on one page; the waiting and the receipt follow on their own.</> },
  ],
  dos: [
    "Say what the payment is for and by when, in the header.",
    "Fill in the number the person used last time; let them change it.",
    "Show the bank transfer reference on its own line, with how long it takes to show.",
    "Keep the receipt in Payments and send it by SMS; say so on the Confirmation.",
    "Explain a penalty in the breakdown in plain words: \"Late payment, 2 months\".",
  ],
  anatomy: [
    { part: "PageHeader", what: "Back to Payments (or Home), the title with the verb and the period (Pay November contributions), the due date." },
    { part: "SummaryTotal", what: "What makes up the amount, line by line, and the total. On a wide screen beside the form, on a phone after the fields." },
    { part: "RadioGroup of CardSelectable", what: "How to pay: Mobile money (icon wallet-money) with PhoneInput as its reveal, Bank transfer (icon bank)." },
    { part: "AmountInput (when the person chooses)", what: "Ejo Heza savings, a partial payment: with min and the currency in the label." },
    { part: "ActionFooter", what: "Cancel (outline) and Pay with the amount (primary); sticky on a phone." },
    { part: "Modal (waiting on the phone)", what: "size sm, not dismissible: where the request went, a Spinner with words, how to find the request, Cancel payment." },
    { part: "Confirmation (the receipt)", what: "The amount paid as the title, who paid what and when, the reference, Download receipt and the way back." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton of the bill; Pay waits for the amount.", example: { id: "state-loading", title: "Loading the bill", code: src("states", "PaymentLoading"), render: <ExampleWidth id="state-loading" width="form"><PaymentLoading /></ExampleWidth> } },
    { state: "Empty", what: "Nothing to pay: an EmptyState with NoPaymentsDueIllustration and when the next amount is due.", example: { id: "state-empty", title: "Nothing to pay", code: src("states", "PaymentNothingDue"), render: <ExampleWidth id="state-empty" width="form"><PaymentNothingDue /></ExampleWidth> } },
    { state: "No results", what: "Not on this page: a payment has no search. A search in Payments is the List page's no-results state." },
    { state: "Waiting", what: "The Modal on top of the page while the phone answers (in the example above, press Pay)." },
    { state: "Error", what: "The phone declined or did not answer: an assertive Alert in the Modal, that no money was taken, and Try again.", example: { id: "state-error", title: "Not approved", code: src("states", "PaymentDeclined"), render: <ExampleWidth id="state-error" width="form"><PaymentDeclined /></ExampleWidth> } },
    { state: "Permission denied", what: "Someone who may not pay for the account: an EmptyState with NoAccessIllustration naming who can, and the invoice to send them.", example: { id: "state-no-access", title: "Not allowed to pay", code: src("states", "PaymentNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><PaymentNoAccess /></ExampleWidth> } },
    { state: "Bank transfer", what: "Not paid yet: an Alert with the reference to use, the account and when it shows.", example: { id: "state-bank", title: "Waiting for a bank transfer", code: src("states", "PaymentBankPending"), render: <ExampleWidth id="state-bank" width="form"><PaymentBankPending /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The form and the SummaryTotal side by side; the footer under the form." },
    { width: "640 to 1023", what: "The SummaryTotal moves above the form, so the total is read before the method." },
    { width: "Below 640", what: "One column, fields at lg; Pay alone and full width in the sticky footer; the waiting Modal fills the width." },
  ],
  writing: [
    "The button says the amount: \"Pay RWF 2,184,000\".",
    "The waiting Modal's title is what to do: \"Approve the payment on your phone\".",
    "The receipt's title is the result with the amount: \"RWF 2,184,000 paid\".",
    "Failures say first whether money was taken: \"No money was taken.\"",
    "Kinyarwanda and French put the currency and the separators their way; the Pay button wraps, never truncates.",
  ],
  a11y: [
    "The method is one RadioGroup with a legend; the phone number's error is linked and read on submit.",
    "The waiting Modal traps focus on Cancel payment; the Spinner's words are read once.",
    "The receipt's title takes focus when it replaces the page.",
    "The SummaryTotal is a list of terms and values with the total last, read in order.",
  ],
  prompts: [
    { prompt: "pay contributions or a penalty", build: "Payment flow: PageHeader, SummaryTotal, method cards with PhoneInput, Pay with the amount, waiting Modal, Confirmation receipt." },
    { prompt: "Ejo Heza balance and top-up", build: "Dashboard for the balance, then Payment flow with AmountInput for the top-up." },
    { prompt: "mobile money checkout", build: "Payment flow: the waiting Modal (not dismissible) with what to do on the phone." },
    { prompt: "pay an invoice by bank transfer", build: "Payment flow with Bank transfer chosen: the reference Alert, then the payment shows when it arrives." },
    { prompt: "receipt after paying", build: "The Confirmation of the Payment flow, with Download receipt; a printable receipt is the Print document pattern." },
  ],
};

export default function PaymentFlowPage() {
  return <PatternDocPage pattern={pattern} />;
}
