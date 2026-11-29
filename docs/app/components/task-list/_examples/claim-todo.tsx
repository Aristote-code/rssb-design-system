import { TaskList, TaskListItem } from "@/registry/ui/task-list";

export function ClaimStillToDo() {
  return (
    <TaskList title="What you still need to do" titleAs="h3">
      <TaskListItem href="#birth-certificate" title="Add your child's birth certificate" status="not-started" hint="We need it to pay your maternity leave" />
      <TaskListItem href="#employer" title="Ask your employer to confirm your leave dates" status="in-progress" hint="Request sent to Umucyo Builders Ltd on 24 Nov 2026" />
      <TaskListItem href="#bank" title="Bank account" status="completed" />
    </TaskList>
  );
}
