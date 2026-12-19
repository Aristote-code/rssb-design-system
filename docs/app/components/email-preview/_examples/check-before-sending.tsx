import { renderEmail } from "@/registry/email/email";
import { allEmails } from "@/registry/email/templates";
import { Button } from "@/registry/ui/button";
import { EmailPreview } from "@/registry/ui/email-preview";

/* A back-office screen: a claims officer checks the email before it goes to the member. */
export function CheckBeforeSending() {
  const email = renderEmail(allEmails("/email/rssb-logo.png")["document-missing"]);
  return (
    <section aria-labelledby="check-email" className="flex w-full min-w-0 flex-col gap-16">
      <div className="flex flex-wrap items-center justify-between gap-16">
        <h2 id="check-email" className="m-0 text-highlight-medium text-primary">
          Check the email to Aline Uwase
        </h2>
        <div className="flex flex-wrap gap-8">
          <Button variant="outline">Edit message</Button>
          <Button leadingIcon="directbox-send">Send email</Button>
        </div>
      </div>
      <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />
    </section>
  );
}
