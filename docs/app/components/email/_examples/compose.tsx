import { EmailButton, EmailHeading, EmailSignoff, EmailSubcopy, EmailText, renderEmail } from "@/registry/email/email";
import { rssbSender } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/* An email of your own, made only of the parts: one heading, plain paragraphs, one button with its
   address written out under the rule. */
export function LifeCertificateEmail() {
  const url = "https://www.rssb.rw/life-certificate";
  const email = renderEmail({
    subject: "Confirm you are still receiving your pension",
    preheader: "Do it by 31 Jan 2027 so your pension keeps coming.",
    sender: rssbSender("/email/rssb-logo.png"),
    why: "You got this email because you receive an RSSB pension.",
    parts: [
      EmailText("Dear Emmanuel,", { greeting: true }),
      EmailHeading("Your yearly life certificate"),
      EmailText(["Once a year we ask every pensioner to confirm they are alive. Do it by ", { strong: "31 Jan 2027" }, " so your pension keeps coming."]),
      EmailText("It takes two minutes on your phone, with your national ID."),
      EmailButton("Confirm now", url),
      EmailSignoff("Kind regards,", "The RSSB team"),
      EmailSubcopy("If the button does not work, copy this address into your browser:", url),
    ],
  });
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} defaultWidth="phone" />;
}
