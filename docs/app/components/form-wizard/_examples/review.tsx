import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { FormWizard } from "@/registry/ui/form-wizard";

const steps = [{ label: "Claim details" }, { label: "Documents" }, { label: "Review and submit" }];

/* The review step: one Card per section, each with an Edit button that goes back to its step. */
export function ReviewStep() {
  return (
    <FormWizard
      title="Occupational injury claim"
      description="Claim for Habimana Jean, 10388211C"
      steps={steps}
      current={3}
      stepTitle="Review and submit"
      stepDescription="Check the claim. You cannot change it after you submit."
      footer={
        <ActionFooter position="sticky" align="between">
          <Button variant="outline" leadingIcon="arrow-left">Back</Button>
          <Button>Submit claim</Button>
        </ActionFooter>
      }
    >
      <Card className="flex flex-col gap-16">
        <div className="flex items-center justify-between gap-12">
          <h3 className="m-0 text-content-bold text-primary">Claim details</h3>
          <Button size="sm" variant="outline" leadingIcon="edit" aria-label="Edit claim details">Edit</Button>
        </div>
        <DescriptionList layout="inline" aria-label="Claim details">
          <DescriptionItem label="Date of injury" date="2026-10-28" />
          <DescriptionItem label="Place">Construction site, Gasabo</DescriptionItem>
          <DescriptionItem label="Treatment">King Faisal Hospital</DescriptionItem>
        </DescriptionList>
      </Card>
      <Card className="flex flex-col gap-16">
        <div className="flex items-center justify-between gap-12">
          <h3 className="m-0 text-content-bold text-primary">Documents</h3>
          <Button size="sm" variant="outline" leadingIcon="edit" aria-label="Edit documents">Edit</Button>
        </div>
        <DescriptionList layout="inline" aria-label="Documents">
          <DescriptionItem label="Medical report">medical-report.pdf</DescriptionItem>
          <DescriptionItem label="Accident report">accident-report.pdf</DescriptionItem>
        </DescriptionList>
      </Card>
    </FormWizard>
  );
}
