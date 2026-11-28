import { Badge } from "@/registry/ui/badge";
import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

/* Claims officer: the actions on one claim sit at the end of its header row. */
export function ClaimHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-16">
      <div className="flex flex-col gap-4">
        <span className="text-feature-bold text-primary">CLM-2026-0142</span>
        <span className="flex items-center gap-8 text-caption-regular text-secondary">
          Uwase Mutoni, outpatient <Badge variant="primary">In review</Badge>
        </span>
      </div>
      <ButtonGroup size="sm" aria-label="Claim CLM-2026-0142">
        <ButtonGroupItem leadingIcon="user-add">Assign</ButtonGroupItem>
        <ButtonGroupItem leadingIcon="document-upload">Documents</ButtonGroupItem>
        <ButtonGroupItem leadingIcon="printer">Print</ButtonGroupItem>
      </ButtonGroup>
    </div>
  );
}
