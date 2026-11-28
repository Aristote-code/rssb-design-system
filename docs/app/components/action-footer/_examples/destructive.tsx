import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";

export function RemoveEmployee() {
  return (
    <ActionFooter>
      <Button variant="outline">Keep employee</Button>
      <Button variant="destructive" leadingIcon="user-remove">
        Remove employee
      </Button>
    </ActionFooter>
  );
}
