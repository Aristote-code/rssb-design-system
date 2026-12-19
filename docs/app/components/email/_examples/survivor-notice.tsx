import { renderEmail } from "@/registry/email/email";
import { rssbSender, survivorNotice } from "@/registry/email/templates";
import { EmailPreview } from "@/registry/ui/email-preview";

/* The notice to a survivor after a member's death: the plainest form, no button and no picture. */
export function SurvivorNoticeEmail() {
  const email = renderEmail(survivorNotice(rssbSender("/email/rssb-logo.png"), { survivorName: "Jean", memberName: "Julie Ineza", reference: "SV2611C031" }));
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />;
}
