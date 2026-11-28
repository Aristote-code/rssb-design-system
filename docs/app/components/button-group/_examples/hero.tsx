import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

export function ClaimActions() {
  return (
    <ButtonGroup aria-label="Claim actions">
      <ButtonGroupItem leadingIcon="folder">Archive</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="edit">Edit</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="trash">Delete</ButtonGroupItem>
    </ButtonGroup>
  );
}
