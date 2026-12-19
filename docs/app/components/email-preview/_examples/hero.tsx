import { renderEmail } from "@/registry/email/email";
import { exampleEmails } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/* The email a member gets when an application arrives, as their inbox shows it. The product passes its
   own hosted copy of the logo (https); the docs use theirs. */
export function ApplicationReceivedPreview() {
  const email = renderEmail(exampleEmails("/email/rssb-logo.png")["application-received"]);
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />;
}
