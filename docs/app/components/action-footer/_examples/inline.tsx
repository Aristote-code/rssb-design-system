import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";

export function InlineFooter() {
  return (
    <ActionFooter>
      <Button variant="outline">Cancel</Button>
      <Button>Submit claim</Button>
    </ActionFooter>
  );
}
