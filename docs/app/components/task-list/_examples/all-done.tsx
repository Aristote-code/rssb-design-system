import { Button } from "@/registry/ui/button";
import { TaskList, TaskListItem } from "@/registry/ui/task-list";

export function AllDone() {
  return (
    <div className="flex flex-col gap-24">
      <TaskList title="Register your company">
        <TaskListItem href="#company-details" title="Company details" status="completed" />
        <TaskListItem href="#bank-account" title="Bank account for contributions" status="completed" />
        <TaskListItem href="#employees" title="Add your employees" status="completed" />
      </TaskList>
      <div className="flex flex-wrap gap-8">
        <Button>Send registration</Button>
      </div>
    </div>
  );
}
