import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { Code } from "@/components/docs/Typography";
import { CheckBeforeSending } from "./_examples/check-before-sending";
import { PaymentSentDark } from "./_examples/dark";
import { ApplicationReceivedPreview } from "./_examples/hero";
import { PaymentSentOnPhone } from "./_examples/phone";
import { SurvivorNoticePreview } from "./_examples/plain";

export const metadata: Metadata = { title: "Email preview" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "email-preview", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/email\//g, "@/lib/email/")
    .trimEnd();
}

const usageCode = `import { renderEmail } from "@/lib/email/email";
import { applicationReceived, rssbSender } from "@/lib/email/templates";
import { EmailPreview } from "@/components/ui/email-preview";

export function ReviewEmail() {
  const email = renderEmail(
    applicationReceived(rssbSender("https://www.rssb.rw/email/rssb-logo.png"), {
      firstName: "Aline",
      service: "old-age pension",
      reference: "PA2502A014",
      days: 30,
      followUrl: "https://www.rssb.rw/applications/PA2502A014",
    }),
  );
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />;
}`;

export default function EmailPreviewPage() {
  const examples: ComponentExample[] = [
    {
      id: "phone",
      title: "At a phone's width",
      notes: ["Phone shows the email 360 wide, Desktop at its own 600. Check the phone first: most members read RSSB email on a phone."],
      code: source("phone"),
      render: <PaymentSentOnPhone />,
    },
    {
      id: "dark",
      title: "In a dark mail app",
      notes: [<>colorScheme=&quot;dark&quot; shows the email&apos;s own dark colours, the ones a mail app set to dark uses.</>],
      code: source("dark"),
      render: <PaymentSentDark />,
    },
    {
      id: "plain",
      title: "The plainest email",
      notes: ["The notice to a survivor: no button and no picture. Plain text switches to the text twin, which some mail apps show instead."],
      code: source("plain"),
      render: <SurvivorNoticePreview />,
    },
    {
      id: "check-before-sending",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Check before sending",
      notes: ["A back-office screen: the officer reads the email to the member before sending it. The email inside is shown, never live: its button and links do not work in the preview."],
      code: source("check-before-sending"),
      render: <CheckBeforeSending />,
    },
  ];
  return (
    <ComponentDocPage
      id="email-preview"
      hero={{ code: source("hero"), render: <ApplicationReceivedPreview /> }}
      usage={{
        path: "/app/messages/review-email.tsx",
        code: usageCode,
        intro: (
          <>
            Use EmailPreview to show an RSSB email on a screen: on the <Code>Email</Code> page and where staff check a message before it goes out. The email itself
            comes from the email templates (registry/email), never from a screen component.
          </>
        ),
        guidance: [
          "Show the sender, the subject and the first line: they are what a member sees first in the inbox.",
          "Check both widths and both colour schemes before a new email goes out.",
          "The preview never sends: put the Send button outside it, beside the screen's other actions.",
        ],
      }}
      examples={examples}
    />
  );
}
