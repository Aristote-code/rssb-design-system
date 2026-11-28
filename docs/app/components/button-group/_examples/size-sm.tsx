import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

export function SmallGroup() {
  return (
    <ButtonGroup size="sm" aria-label="Statement">
      <ButtonGroupItem leadingIcon="eye">View</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="printer">Print</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="document-download">Download</ButtonGroupItem>
    </ButtonGroup>
  );
}
