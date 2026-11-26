import { Button } from "@/registry/ui/button";
import { Select, SelectItem } from "@/registry/ui/select";

export function ClaimDocument() {
  return (
    <div className="grid gap-16">
      <Select
        label="Document type"
        hint="Add each document for your occupational hazard claim one at a time"
        required
        placeholder="Select a document type"
        name="documentType"
      >
        <SelectItem value="accident-report">Accident report from your employer</SelectItem>
        <SelectItem value="medical-report">Medical report</SelectItem>
        <SelectItem value="discharge-note">Hospital discharge note</SelectItem>
        <SelectItem value="medical-receipts">Receipts for medical costs</SelectItem>
        <SelectItem value="police-report">Police report</SelectItem>
        <SelectItem value="witness-statement">Witness statement</SelectItem>
        <SelectItem value="national-id">National ID</SelectItem>
        <SelectItem value="payslip">Last payslip before the accident</SelectItem>
      </Select>
      <div className="flex flex-wrap gap-8">
        <Button variant="outline" leadingIcon="document-upload">
          Upload document
        </Button>
      </div>
    </div>
  );
}
