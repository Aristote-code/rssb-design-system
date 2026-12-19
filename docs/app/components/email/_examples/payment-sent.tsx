import { renderEmail } from "@/registry/email/email";
import { paymentSent, rssbSender } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/* Payment sent: the details as label and value rows, the amount and the reference in bold. */
export function PaymentSentEmail() {
  const email = renderEmail(
    paymentSent(rssbSender("/email/rssb-logo.png"), {
      firstName: "Aline",
      what: "monthly pension",
      amount: "RWF 694,842",
      date: "28 Nov 2026",
      account: "Bank of Kigali, account ending 4821",
      reference: "PY2611B207",
      statementUrl: "https://www.rssb.rw/statements",
    }),
  );
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />;
}
