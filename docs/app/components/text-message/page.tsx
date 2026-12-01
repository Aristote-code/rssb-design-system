import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Callout } from "@/components/docs/Callout";
import { ComponentPreview } from "@/components/docs/ComponentPreview";
import { DocPage } from "@/components/docs/DocPage";
import { DocTable } from "@/components/docs/DocTable";
import type { TocItem } from "@/components/docs/OnThisPage";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";
import { SmsPreview } from "@/registry/ui/sms-preview";
import { WriteSms } from "../sms-preview/_examples/editable";
import { SMS, SMS_PAYMENT_FR, SMS_PAYMENT_RW } from "../sms-preview/_examples/messages";

export const metadata: Metadata = { title: "Text message" };

const EX = path.join(process.cwd(), "app", "components", "sms-preview", "_examples");
const source = (file: string) => readFileSync(path.join(EX, file), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();

const MESSAGES: Array<{ id: string; title: string; note: string; text: string; time?: string; clock?: string }> = [
  { id: "payment-sent", title: "Payment sent", note: "The amount, the account, the reference.", text: SMS.paymentSent },
  { id: "application-received", title: "Application received", note: "The reference and when we reply.", text: SMS.applicationReceived },
  { id: "document-missing", title: "A document is missing", note: "What is missing, by when, where to add it.", text: SMS.documentMissing },
  { id: "one-time-code", title: "One-time code", note: "The code first, how long it works, never share it.", text: SMS.oneTimeCode },
  { id: "survivor-notice", title: "Notice to a survivor", note: "One sentence of condolence, what happens next, who to call.", text: SMS.survivorNotice, time: "Tuesday 20:21", clock: "20:21" },
];

export default function TextMessagePage() {
  const toc: TocItem[] = [
    { id: "look", title: "How a message looks", level: 2 },
    { id: "write", title: "Write one", level: 2 },
    { id: "messages", title: "RSSB messages", level: 2 },
    ...MESSAGES.map((m) => ({ id: m.id, title: m.title, level: 3 as const })),
    { id: "languages", title: "In three languages", level: 2 },
    { id: "rules", title: "Rules", level: 2 },
    { id: "count", title: "How messages are counted", level: 2 },
  ];
  return (
    <DocPage href="/components/text-message" toc={toc}>
      <PageHeader
        eyebrow="Messages"
        title="Text message"
        lead="What RSSB sends by text: who it is from first, one job, the reference, and the short code 4044 as the only number. Shown as Android and iOS draw it, with the count that says what it costs."
      />

      <H2 id="look">How a message looks</H2>
      <P>The same message on the two phones members have. The facts under them say how many characters and message parts it takes.</P>
      <ComponentPreview code={source("hero.tsx")} label="Payment sent, Android and iOS">
        <SmsPreview messages={[SMS.paymentSent]} />
      </ComponentPreview>

      <H2 id="write">Write one</H2>
      <P>Type a message and watch both phones and the count.</P>
      <ComponentPreview code={source("editable.tsx")} label="Write a text message">
        <WriteSms />
      </ComponentPreview>

      <H2 id="messages">RSSB messages</H2>
      {MESSAGES.map((m) => (
        <section key={m.id} aria-labelledby={m.id}>
          <H3 id={m.id}>{m.title}</H3>
          <P>{m.note}</P>
          <ComponentPreview code={`<SmsPreview messages={[${JSON.stringify(m.text)}]} />`} label={m.title}>
            <SmsPreview messages={[m.text]} time={m.time} clock={m.clock} />
          </ComponentPreview>
        </section>
      ))}

      <H2 id="languages">In three languages</H2>
      <P>Members choose Kinyarwanda, English or French; the message goes in their language. Plain, short sentences in each.</P>
      <DocTable
        caption="The payment message in three languages"
        columns={[{ label: "Language", width: "18%" }, { label: "Message" }]}
        rows={[
          { key: "rw", cells: ["Kinyarwanda", <span key="rw" lang="rw">{SMS_PAYMENT_RW}</span>] },
          { key: "en", cells: ["English", SMS.paymentSent] },
          { key: "fr", cells: ["French", <span key="fr" lang="fr">{SMS_PAYMENT_FR}</span>] },
        ]}
      />
      <ComponentPreview code={`<SmsPreview platform="android" messages={[${JSON.stringify(SMS_PAYMENT_RW)}]} />`} label="Payment sent in Kinyarwanda">
        <div lang="rw">
          <SmsPreview platform="android" messages={[SMS_PAYMENT_RW]} />
        </div>
      </ComponentPreview>

      <H2 id="rules">Rules</H2>
      <Callout title="One message, one job">Who it is from, what happened, what to do, how to reach us. Another job is another message.</Callout>
      <DocTable
        caption="Do and don't"
        columns={[{ label: "Do", width: "50%" }, { label: "Don't" }]}
        rows={[
          { key: "from", cells: ["Start with \"RSSB:\", so it is clear who it is from before anything else.", "Start with \"Dear valued member\" or the member's full name."] },
          { key: "ref", cells: ["Give the reference: PA2502A014.", "Leave the person to find which application you mean."] },
          { key: "number", cells: ["Give the short code 4044 as the only number to call.", "Give a mobile number, or any number that is not RSSB's short code."] },
          { key: "link", cells: ["Write the official address in full, www.rssb.rw, if a link is needed at all.", "A link shortener or any other address."] },
          { key: "secret", cells: ["Say RSSB will never ask for a code, a PIN or a password.", "Ask for a PIN, a password or a code by text."] },
          { key: "personal", cells: ["The first name only.", "A national ID, a date of birth, an account number in full or a diagnosis."] },
          { key: "amount", cells: ["Write amounts as RWF 694,842: RWF, a space, the figure with commas.", "A thin or non-breaking space, a curly quote or a long dash: each is outside the basic set and halves what a message holds."] },
        ]}
      />

      <H2 id="count">How messages are counted</H2>
      <ul className="prose-ul">
        <li>A message of the basic GSM set holds 160 characters; a longer one is split into parts of 153. ^ {"{ }"} [ ] ~ \ | € count twice.</li>
        <li>
          One character outside the set (a curly quote ’, a long dash —, an accented letter the set lacks, an emoji) turns the whole message into parts of 70, or 67
          when split. The preview names it.
        </li>
        <li>
          A product sets the most parts it sends with <Code>maxParts</Code> (2 by default); past it the count turns to the warning tone.
        </li>
      </ul>
    </DocPage>
  );
}
