import { NoClaimsIllustration } from "@/registry/illustrations";
import { PageHeader } from "@/registry/ui/page-header";

/* The intro of a landing page that opens a group of services: a title, one sentence, the
   illustration at the end. Plain on the page; the illustration carries the colour. */
export function PensionServicesIntro() {
  return (
    <PageHeader
      titleAs="h2"
      title="Pension services"
      description="Apply for your pension, ask for your contributions back or send your life certificate."
      illustration={<NoClaimsIllustration />}
    />
  );
}
