import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

export function DisabledItems() {
  return (
    <div className="flex flex-col items-center gap-16">
      <ButtonGroup aria-label="Statement pages">
        <ButtonGroupItem leadingIcon="arrow-left" disabled>
          Previous
        </ButtonGroupItem>
        <ButtonGroupItem>Next</ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup aria-label="Claim actions">
        <ButtonGroupItem leadingIcon="folder" disabled>
          Archive
        </ButtonGroupItem>
        <ButtonGroupItem leadingIcon="edit" disabled>
          Edit
        </ButtonGroupItem>
        <ButtonGroupItem leadingIcon="trash" disabled>
          Delete
        </ButtonGroupItem>
      </ButtonGroup>
    </div>
  );
}
