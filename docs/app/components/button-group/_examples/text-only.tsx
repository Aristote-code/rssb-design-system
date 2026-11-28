import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

export function TextOnly() {
  return (
    <ButtonGroup aria-label="Employee record">
      <ButtonGroupItem>Edit</ButtonGroupItem>
      <ButtonGroupItem>Transfer</ButtonGroupItem>
      <ButtonGroupItem>Deactivate</ButtonGroupItem>
    </ButtonGroup>
  );
}
