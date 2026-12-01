import { renderEmail } from "@/registry/email/email";
import { exampleEmails } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/* The same email in a mail app set to dark: the email carries its own dark colours. */
export function PaymentSentDark() {
  const email = renderEmail(exampleEmails("/email/rssb-logo.png")["payment-sent"]);
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} colorScheme="dark" defaultWidth="phone" />;
}
