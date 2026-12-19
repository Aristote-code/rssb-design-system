import { renderEmail } from "@/registry/email/email";
import { applicationReceived, rssbSender } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/* Application received: the reference box and one button. */
export function ApplicationReceivedEmail() {
  const email = renderEmail(
    applicationReceived(rssbSender("/email/rssb-logo.png"), {
      firstName: "Aline",
      service: "old-age pension",
      reference: "PA2502A014",
      days: 30,
      followUrl: "https://www.rssb.rw/applications/PA2502A014",
    }),
  );
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />;
}
