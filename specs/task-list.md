# Task list: rules for agents

The tasks someone must finish before they can send something, in any order: each a row with its name (a link to do it), an optional hint and its status, under a line that says how many are done. Facts (props, values, tokens) of TaskList, TaskListItem and TaskListSummary are in [task-list.spec.json](task-list.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/task-list.tsx` to `components/ui/task-list.tsx` unchanged (beside `badge.tsx`, `link.tsx` and the Icon files), then:

```tsx
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function RegisterCompany() {
  return (
    <TaskList title="Register your company">
      <TaskListItem href="/register/company" title="Company details" status="completed" />
      <TaskListItem href="/register/employees" title="Add your employees" status="in-progress" />
      <TaskListItem title="Check and send" status="cannot-start" hint="Finish every task above first" />
    </TaskList>
  );
}
```

## Rules

1. **Any order, then send.** Use a Task list when the tasks can be done in any order and all must be done before sending: an employer's registration, joining Ejo Heza, what a claim still needs. Steps in a fixed order, one screen after another, are a [Form wizard](form-wizard.md).
2. **Four statuses, as words:** `not-started`, `in-progress`, `completed`, `cannot-start`. The component draws the Badge (dot, never the icon: it is a list) or the muted words; never draw your own status.
3. **A task that waits is `cannot-start`,** with the reason in `hint` ("Finish Company details first"). It has no `href`: it is plain text, not a disabled link.
4. **Name the task, not the screen:** a noun phrase ("Company details") or a verb and its thing ("Add your employees"), one line. A hint is one short line: what the task needs or how far it is ("12 of 40 employees added").
5. **The summary is counted for you** ("3 of 5 tasks completed"). Tasks split under several headings: one `TaskListSummary` over them, and `showSummary={false}` on each TaskList.
6. **The send Button comes after the list** and stays enabled; on submit, list what is still to do in an ErrorSummary. Never disable it to signal unfinished tasks.
7. **Completed tasks stay links,** so people can check and change their answers until they send.
8. **Words from the translation files** through `text` (status words and the summary). Kinyarwanda and French are longer: the status moves under the name below 640.

## Good examples

### Employer registration

```tsx
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function EmployerOnboarding() {
  return (
    <TaskList title="Register your company">
      <TaskListItem href="/register/company" title="Company details" status="completed" />
      <TaskListItem href="/register/bank" title="Bank account for contributions" status="completed" />
      <TaskListItem href="/register/employees" title="Add your employees" status="in-progress" hint="12 of 40 employees added" />
      <TaskListItem href="/register/documents" title="Upload documents" status="not-started" />
      <TaskListItem title="Check and send" status="cannot-start" hint="Finish every task above first" />
    </TaskList>
  );
}
```

### What a claim still needs, under the claim's heading

```tsx
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function ClaimStillToDo() {
  return (
    <TaskList title="What you still need to do" titleAs="h3">
      <TaskListItem href="/claims/CLM-0142/birth-certificate" title="Add your child's birth certificate" status="not-started" />
      <TaskListItem href="/claims/CLM-0142/bank" title="Bank account" status="completed" />
    </TaskList>
  );
}
```

### Tasks in groups with one summary

```tsx
import { TaskList, TaskListItem, TaskListSummary } from "@/components/ui/task-list";

export function GroupedTasks() {
  return (
    <div className="flex flex-col gap-32">
      <TaskListSummary completed={2} total={4} />
      <TaskList title="Your company" showSummary={false}>
        <TaskListItem href="/register/company" title="Company details" status="completed" />
        <TaskListItem href="/register/bank" title="Bank account" status="completed" />
      </TaskList>
      <TaskList title="Your employees" showSummary={false}>
        <TaskListItem href="/register/employees" title="Add your employees" status="in-progress" />
        <TaskListItem title="First declaration" status="cannot-start" hint="Add your employees first" />
      </TaskList>
    </div>
  );
}
```

### In Kinyarwanda

```tsx
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function TaskListRw() {
  return (
    <TaskList
      lang="rw"
      title="Iyandikishe muri Ejo Heza"
      text={{
        status: { "not-started": "Ntibiratangira", "in-progress": "Birakorwa", completed: "Byarangiye", "cannot-start": "Ntibirashoboka" },
        summary: (done, total) => `Imirimo ${done} kuri ${total} yarangiye`,
      }}
    >
      <TaskListItem href="/ejo-heza/ibikuranga" title="Ibikuranga" status="completed" />
      <TaskListItem href="/ejo-heza/abazungura" title="Abazungura" status="not-started" />
    </TaskList>
  );
}
```

## Bad examples, with the fix

### A status the list does not have

```tsx bad unknown-value
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function Wrong() {
  return (
    <TaskList title="Register your company">
      <TaskListItem href="/register/company" title="Company details" status="done" />
    </TaskList>
  );
}
```

Fix: `status="completed"`. The four statuses are not-started, in-progress, completed and cannot-start.

### A hand-made status badge

```tsx bad unknown-prop
import { Badge } from "@/components/ui/badge";
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function OwnBadge() {
  return (
    <TaskList title="Register your company">
      <TaskListItem href="/register/company" title="Company details" status="completed" badge={<Badge variant="success">Done</Badge>} />
    </TaskList>
  );
}
```

Fix: give `status`; the item draws the Badge with the right word and dot.

### A disabled link for a task that waits

```tsx bad unknown-prop
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function DisabledTask() {
  return (
    <TaskList title="Register your company">
      <TaskListItem href="/register/send" title="Check and send" status="not-started" disabled />
    </TaskList>
  );
}
```

Fix: `status="cannot-start"` with the reason in `hint`, and no `href`.
