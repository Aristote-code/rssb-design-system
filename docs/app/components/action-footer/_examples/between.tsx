import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";

/* A step of a wizard: Back at the start, Continue at the end. */
export function WizardStep() {
  return (
    <ActionFooter align="between">
      <Button variant="outline" leadingIcon="arrow-left">
        Back
      </Button>
      <Button trailingIcon="arrow-right">Continue</Button>
    </ActionFooter>
  );
}
