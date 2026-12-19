import { renderEmail } from "@/registry/email/email";
import { exampleEmails } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/* The plainest email, the notice to a survivor: no button, no picture. */
export function SurvivorNoticePreview() {
  const email = renderEmail(exampleEmails("/email/rssb-logo.png")["survivor-notice"]);
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />;
}
