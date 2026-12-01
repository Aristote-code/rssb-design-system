import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Callout } from "@/components/docs/Callout";
import { ComponentPreview } from "@/components/docs/ComponentPreview";
import { DocPage } from "@/components/docs/DocPage";
import { DocTable } from "@/components/docs/DocTable";
import type { TocItem } from "@/components/docs/OnThisPage";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";
import { renderEmail } from "@/registry/email/email";
import { allEmails } from "@/registry/email/templates";
import { ApplicationReceivedEmail } from "./_examples/application-received";
import { LifeCertificateEmail } from "./_examples/compose";
import { PaymentSentEmail } from "./_examples/payment-sent";
import { SurvivorNoticeEmail } from "./_examples/survivor-notice";

export const metadata: Metadata = { title: "Email" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "email", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/email\//g, "@/lib/email/")
    .trimEnd();

const PARTS: Array<[string, string]> = [
  ["EmailLayout", "The whole email: subject, preheader (the first line the inbox shows), the parts of the card, why the person got it."],
  ["EmailHeader", "The RSSB logo, a hosted PNG with alt text, centred above the card. Drawn by the layout."],
  ["EmailIllustration", "Optional: a picture band at the top of the card, 72 to 96 high, on bg-subtle."],
  ["EmailText", "A paragraph; with greeting, the bold \"Dear Aline,\" line. Bold only for a figure a person must find again; links written out."],
  ["EmailHeading", "The one heading, when the email needs one."],
  ["EmailInset", "The reference box (label over the value, as the result pop-ups show it) or a short notice. At most one."],
  ["EmailDetails", "Label and value rows: an amount, a date, an account."],
  ["EmailSteps", "Numbered steps: what the person does next."],
  ["EmailButton", "The one button: a padded bg-primary cell Outlook draws, 44 high, centred. Flat: no gradient in mail."],
  ["EmailSignoff", "\"Kind regards,\" and the team."],
  ["EmailSubcopy", "Under a rule: the button's address written out, for a mail app that drops the button."],
  ["EmailFooter", "Why the person got it, the free number and the website, the address. Quiet text on the page, no bar. Drawn by the layout."],
];

export default function EmailPage() {
  const all = allEmails("/email/rssb-logo.png");
  const ready = Object.entries(all).map(([id, layout]) => ({ id, ...renderEmail(layout) }));
  const toc: TocItem[] = [
    { id: "look", title: "What an RSSB email looks like", level: 2 },
    { id: "parts", title: "The parts", level: 2 },
    { id: "examples", title: "Examples", level: 2 },
    { id: "application-received", title: "Application received", level: 3 },
    { id: "payment-sent", title: "Payment sent", level: 3 },
    { id: "survivor-notice", title: "Notice to a survivor", level: 3 },
    { id: "your-own", title: "An email of your own", level: 3 },
    { id: "ready", title: "Ready emails", level: 2 },
    { id: "rules", title: "Rules", level: 2 },
    { id: "html", title: "How it is built", level: 2 },
    { id: "tested", title: "Tested in", level: 2 },
  ];
  return (
    <DocPage href="/components/email" toc={toc}>
      <PageHeader
        eyebrow="Messages"
        title="Email"
        lead="What RSSB sends by email: one job per email, in plain words, with one button and the address written out. Built from a few parts into HTML every mail app draws, with a plain-text twin."
      />

      <H2 id="look">What an RSSB email looks like</H2>
      <P>The RSSB logo over a white card on the page grey; a bold greeting; two or three short paragraphs; at most one box; one button; the sign-off; the address written out under a rule; then who sent it and why.</P>
      <ComponentPreview code={source("application-received")} label="Application received email">
        <ApplicationReceivedEmail />
      </ComponentPreview>

      <H2 id="parts">The parts</H2>
      <P>
        A product never writes a table: it composes these parts, in this order, into an <Code>EmailLayout</Code>, and <Code>renderEmail</Code> returns the subject, the
        preheader, the HTML and the text twin.
      </P>
      <DocTable caption="The parts of an email" columns={[{ label: "Part", width: "26%" }, { label: "What it is" }]} rows={PARTS.map(([name, what]) => ({ key: name, cells: [<Code key="c">{name}</Code>, what] }))} />

      <H2 id="examples">Examples</H2>
      <H3 id="application-received">Application received</H3>
      <P>The reference box and one button. Plain text shows the twin some mail apps show instead.</P>
      <ComponentPreview code={source("application-received")} label="Application received">
        <ApplicationReceivedEmail />
      </ComponentPreview>
      <H3 id="payment-sent">Payment sent</H3>
      <P>The details as rows; the amount and the payment reference in bold, because the person looks for them again.</P>
      <ComponentPreview code={source("payment-sent")} label="Payment sent">
        <PaymentSentEmail />
      </ComponentPreview>
      <H3 id="survivor-notice">Notice to a survivor</H3>
      <P>The plainest form, after a member&apos;s death: one sentence of condolence, what happens next, who to call. No button, no picture.</P>
      <ComponentPreview code={source("survivor-notice")} label="Notice to a survivor">
        <SurvivorNoticeEmail />
      </ComponentPreview>
      <H3 id="your-own">An email of your own</H3>
      <P>Made only of the parts: here the yearly life certificate, shown at a phone&apos;s width.</P>
      <ComponentPreview code={source("compose")} label="Life certificate email">
        <LifeCertificateEmail />
      </ComponentPreview>

      <H2 id="ready">Ready emails</H2>
      <P>
        Each is a function in <Code>templates.ts</Code> that takes the facts and returns an <Code>EmailLayout</Code>. The words come from the translation files.
      </P>
      <DocTable
        caption="Ready emails"
        columns={[{ label: "Function", width: "26%" }, { label: "Subject", width: "38%" }, { label: "First line" }]}
        rows={ready.map((e) => ({ key: e.id, cells: [<Code key="c">{e.id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())}</Code>, e.subject, e.preheader] }))}
      />

      <H2 id="rules">Rules</H2>
      <Callout title="One job per email">Say what happened, what the person does next and how; then stop. Another job is another email.</Callout>
      <DocTable
        caption="Do and don't"
        columns={[{ label: "Do", width: "50%" }, { label: "Don't" }]}
        rows={[
          { key: "button", cells: ["One button, a verb and a noun: \"Follow your application\".", "Two buttons, or \"Click here\"."] },
          { key: "address", cells: ["Write the address out: www.rssb.rw/applications/PA2502A014, and again under the rule.", "Hide the address behind words, or use a link shortener."] },
          { key: "secret", cells: ["Say RSSB never asks for a password or PIN by email, text or phone.", "Ask for a password, a PIN or a code, or link to a page that asks for one outside the RSSB site."] },
          { key: "bold", cells: ["Bold the greeting and a figure a person must find again: a reference, an amount, a date.", "Bold for emphasis, italics, colour, capitals or another font."] },
          { key: "subject", cells: ["Put what happened in the subject and the one fact in the first line.", "\"Notification\", \"Update\" or \"Important\" as a subject."] },
          { key: "plain", cells: ["Short sentences, everyday words, \"you\".", "An emoji in the greeting, or a coloured footer bar."] },
        ]}
      />

      <H2 id="html">How it is built</H2>
      <ul className="prose-ul">
        <li>Table layout, 600 wide and fluid below; inline styles only. The one style block holds the dark colours, nothing that lays anything out.</li>
        <li>
          Every colour is a literal from <Code>email-tokens.ts</Code>, which <Code>npm run tokens</Code> writes from the tokens (mail apps have no CSS variables).
          A colour written by hand in an email fails <Code>npm run check:tokens</Code>.
        </li>
        <li>The system font stack, DM Sans first: web fonts do not load in mail apps.</li>
        <li>Images are hosted (https) with alt text, width and height. Every link is absolute https.</li>
        <li>The button is a flat bg-primary cell: gradients are unreliable in mail apps.</li>
        <li>The plain-text twin is made from the same parts, so it has the same reference and the same address.</li>
      </ul>
      <P>
        Copy <Code>docs/registry/email/email.ts</Code>, <Code>templates.ts</Code> and <Code>email-tokens.ts</Code> to <Code>lib/email/</Code>, and host the logo PNG
        (<Code>docs/public/email/rssb-logo.png</Code>) on the product&apos;s own https address.
      </P>

      <H2 id="tested">Tested in</H2>
      <P>Only what was really opened. A preview is not a mail app.</P>
      <DocTable
        caption="Where the emails were checked"
        columns={[{ label: "Where", width: "34%" }, { label: "How", width: "26%" }, { label: "Result" }]}
        rows={[
          { key: "preview-600", cells: ["Email preview, desktop (600), light and dark", "Previewed (Chromium)", "Lays out, every check of the email test passes"] },
          { key: "preview-360", cells: ["Email preview, phone (360), light and dark", "Previewed (Chromium)", "Fluid, no sideways scroll"] },
          { key: "gmail", cells: ["Gmail (web, Android)", "Not opened yet", "Not yet tested"] },
          { key: "outlook", cells: ["Outlook (Windows, web)", "Not opened yet", "Not yet tested"] },
          { key: "apple", cells: ["Apple Mail (macOS, iOS)", "Not opened yet", "Not yet tested"] },
        ]}
      />
    </DocPage>
  );
}
