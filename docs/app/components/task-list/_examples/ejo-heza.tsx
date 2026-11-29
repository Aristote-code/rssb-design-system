import { TaskList, TaskListItem } from "@/registry/ui/task-list";

export function EjoHezaRegistration() {
  return (
    <TaskList title="Join Ejo Heza">
      <TaskListItem href="#about-you" title="About you" status="completed" />
      <TaskListItem href="#contribution" title="How much you will save" status="in-progress" hint="Choose an amount and how often" />
      <TaskListItem href="#beneficiaries" title="Beneficiaries" status="not-started" hint="Who receives your savings if you die" />
      <TaskListItem href="#mobile-money" title="Mobile money number" status="not-started" />
    </TaskList>
  );
}
