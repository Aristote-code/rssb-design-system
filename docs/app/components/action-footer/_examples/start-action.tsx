import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";

export function WithSaveDraft() {
  return (
    <ActionFooter
      start={
        <Button variant="tertiary" leadingIcon="save-2">
          Save draft
        </Button>
      }
    >
      <Button variant="outline">Cancel</Button>
      <Button>Submit claim</Button>
    </ActionFooter>
  );
}
