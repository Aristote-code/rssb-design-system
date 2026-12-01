import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { AndroidOnly } from "./_examples/android";
import { WriteSms } from "./_examples/editable";
import { PaymentSms } from "./_examples/hero";
import { IosOnly } from "./_examples/ios";
import { CurlyQuote } from "./_examples/outside";
import { TooLong } from "./_examples/too-long";

export const metadata: Metadata = { title: "Text message preview" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "sms-preview", "_examples");
const source = (file: string) => readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();

const usageCode = `import { SmsPreview } from "@/components/ui/sms-preview";

export function PaymentMessage() {
  return (
    <SmsPreview messages={["RSSB: Aline, we sent your pension of RWF 694,842 to your Bank of Kigali account on 28 Nov. Ref PY2611B207. Questions? Call 4044 free."]} />
  );
}`;

export default function SmsPreviewPage() {
  const examples: ComponentExample[] = [
    { id: "editable", title: "Write and watch the count", notes: ["Type in the box: the phones and the count follow. 160 characters make one message; split, each part holds 153."], code: source("editable"), render: <WriteSms /> },
    { id: "outside", title: "A character outside the basic set", notes: ["One curly quote, long dash or accented letter the basic set lacks turns the whole message into 70 characters per part (67 when split). The count names it: type a straight quote instead."], code: source("outside"), render: <CurlyQuote /> },
    { id: "too-long", title: "Too long", notes: ["Past maxParts (2 by default) the count turns to the warning tone. Cut it to one job."], code: source("too-long"), render: <TooLong /> },
    { id: "android", title: "Android only", notes: [<>platform=&quot;android&quot;: one look, when a page shows many messages.</>], code: source("android"), render: <AndroidOnly /> },
    { id: "ios", title: "iPhone only", notes: [<>platform=&quot;ios&quot;: the grey bubble with its tail, the short code in the platform&apos;s blue.</>], code: source("ios"), render: <IosOnly /> },
  ];
  return (
    <ComponentDocPage
      id="sms-preview"
      hero={{ code: source("hero"), render: <PaymentSms /> }}
      usage={{
        path: "/app/messages/payment-message.tsx",
        code: usageCode,
        intro: "Use SmsPreview to show a text message RSSB sends as a member's phone shows it, in the Android and the iOS look, with its count. For writing and checking message copy: the rules are on the Text message page.",
        guidance: [
          "Show both looks side by side (the default); one look only where a page lists many messages.",
          "Keep the count line: it is how a writer sees a message split or a character cost more.",
          "Nothing in the drawing is tappable; it is a picture of the phone.",
        ],
      }}
      examples={examples}
    />
  );
}
