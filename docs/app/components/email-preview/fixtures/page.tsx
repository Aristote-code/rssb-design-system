import type { Metadata } from "next";
import { renderEmail } from "@/registry/email/email";
import { allEmails, exampleEmails } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/** Test fixture (not in the nav, not indexed): the three example emails as a product sends them (logo on https), every ready email, the widths and the dark form. */
export const metadata: Metadata = { title: "Email preview fixtures", robots: { index: false } };

const PRODUCT_LOGO = "https://www.rssb.rw/email/rssb-logo.png";

export default function EmailPreviewFixtures() {
  const examples = exampleEmails(PRODUCT_LOGO);
  const all = allEmails(PRODUCT_LOGO);
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1>Email preview fixtures</h1>
      {Object.entries(examples).map(([id, layout]) => {
        const e = renderEmail(layout);
        return (
          <div key={id} data-case={id} data-email={id}>
            <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={e.subject} preheader={e.preheader} html={e.html} plainText={e.text} />
            <pre hidden data-part="raw-text">{e.text}</pre>
          </div>
        );
      })}
      <div data-case="phone">
        {(() => {
          const e = renderEmail(examples["payment-sent"]);
          return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={e.subject} preheader={e.preheader} html={e.html} defaultWidth="phone" />;
        })()}
      </div>
      <div data-case="dark">
        {(() => {
          const e = renderEmail(examples["payment-sent"]);
          return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={e.subject} preheader={e.preheader} html={e.html} colorScheme="dark" />;
        })()}
      </div>
      <div data-case="all" hidden>
        {Object.entries(all).map(([id, layout]) => {
          const e = renderEmail(layout);
          return (
            <template key={id} data-email={id} data-subject={e.subject} data-preheader={e.preheader} data-text={e.text} data-html={e.html} />
          );
        })}
      </div>
    </main>
  );
}
