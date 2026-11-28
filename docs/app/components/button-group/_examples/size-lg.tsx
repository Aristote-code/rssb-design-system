import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

export function LargeGroup() {
  return (
    <ButtonGroup size="lg" aria-label="Statement">
      <ButtonGroupItem leadingIcon="printer">Print</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="document-download">Download</ButtonGroupItem>
    </ButtonGroup>
  );
}
