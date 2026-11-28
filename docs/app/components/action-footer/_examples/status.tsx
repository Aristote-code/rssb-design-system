import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";

export function WithSavedStatus() {
  return (
    <ActionFooter start={<span role="status">Saved at 10:42</span>}>
      <Button variant="outline">Discard changes</Button>
      <Button>Publish</Button>
    </ActionFooter>
  );
}
