import { NoDocumentsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

/* An intro with its one action under the sentence. */
export function MedicalServicesIntro() {
  return (
    <PageHeader
      titleAs="h2"
      title="Medical services"
      description="Get your medical card, add a dependant or ask for a refund of what you paid at a clinic."
      illustration={<NoDocumentsIllustration />}
      actions={
        <Button asChild>
          <a href="#medical-card">Get your medical card</a>
        </Button>
      }
    />
  );
}
