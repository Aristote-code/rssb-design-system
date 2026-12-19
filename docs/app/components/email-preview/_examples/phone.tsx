import { renderEmail } from "@/registry/email/email";
import { exampleEmails } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/* Checked at a phone's width first: most members read RSSB email on a phone. */
export function PaymentSentOnPhone() {
  const email = renderEmail(exampleEmails("/email/rssb-logo.png")["payment-sent"]);
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} defaultWidth="phone" />;
}
