# Task list hub: rules for agents

A pattern, not a component: a long application split into tasks people finish in any order and over several days, then check and send (employer registration, joining Ejo Heza, a claim that needs several documents). It uses layout **L5 Form or wizard** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [Alert](alert.md), [TaskList](task-list.md) (TaskListSummary, TaskList per group, TaskListItem) and a help [Card](card.md). Live page: `/components/task-list-hub`.

**The decisions this page settles:** tasks that can be done in any order are a TaskList, never a Stepper; one summary line; status in words; a task that cannot start stays visible without a link and says why; sending is the last task (Check and send), never a Submit Button on the hub; each task is its own short form that comes back to the hub.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't force a Stepper on tasks that can be done in any order: a TaskList; a Stepper only when each step needs the one before. | review | `pattern/hub-stepper-for-any-order` |
| Don't build the list from Cards, ListRowCards or checkboxes: TaskList and TaskListItem (whole row is the link, status in words). | lint | `pattern/hub-hand-built-list` |
| Don't show a task's status by an icon or colour alone: the TaskListItem prints the word (Not started, In progress, Completed). | review | `pattern/hub-status-colour` |
| Don't hide a task that cannot start yet: it stays in the list with cannot-start and a hint saying what must happen first. | review | `pattern/hub-hidden-locked` |
| Don't give a cannot-start task a link or a disabled Button: leave out its href. | lint | `pattern/hub-disabled-link` |
| Don't put a Submit Button on the hub: sending is the last task, Check and send, which opens the review page. | review | `pattern/hub-submit-on-hub` |
| Don't put every task's questions on the hub: each task is its own short form that returns to the hub when saved. | review | `pattern/hub-all-in-one-page` |
| Don't leave the person to count: one summary line ("3 of 6 tasks completed"), above the list or the groups. | review | `pattern/hub-no-summary` |
| Don't repeat the summary in every group: one TaskListSummary, and showSummary={false} on each grouped TaskList. | lint | `pattern/hub-many-summaries` |
| Don't lose finished tasks when the person leaves: say that tasks are saved and how long the application stays open. | review | `pattern/hub-lost-progress` |
| Don't list more than about ten tasks: group them under headings, or split the application. | review | `pattern/hub-too-many-tasks` |
| Don't put help or links that are not tasks inside the TaskList: help sits beside the list (a Card) or under it. | review | `pattern/hub-help-in-list` |

## Do's

- Name each task by what the person does: "Add your employees", not "Employees".
- Give an in-progress task a hint with how far it is: "12 of 40 employees added".
- Group tasks under a heading by what they are about when there are more than five.
- When RSSB sends a task back, put it back in progress with what to change.
- Make Check and send a link once every other task is completed.

## Anatomy

1. **PageHeader**: The application's name as a verb (Register your company) and that tasks are saved.
2. **Alert (info)**: When it was saved and how long the application stays open; a warning when RSSB sent a task back.
3. **TaskListSummary**: One line: how many tasks are completed, above the groups.
4. **TaskList (per group)**: A heading and TaskListItems: the task, its status word, a hint; cannot-start without a link.
5. **TaskList (Send)**: Check and send, the last task; it opens the review page (the Form or wizard's review step).
6. **Card (beside)**: Help: a phone number and a guide; never a task.

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton of the summary line and the rows. |
| Empty | Nothing started: every task Not started and the summary says 0 of 6; no separate empty state, the list is the way in. |
| No results | Not on this page: a task list has no search. |
| Error | A task could not save: an assertive Alert, the work kept on the device, the task in progress. |
| Permission denied | Someone who did not start the registration: an EmptyState with NoAccessIllustration naming who can continue. |
| Ready to send | Every task completed: Check and send becomes a link with a hint. |
| Sent back | An Alert warning with what to change, and that task back in progress with a hint. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The task groups and the help Card side by side. |
| 640 to 1023 | The help Card moves under the list. |
| Below 640 | One list, each row full width; the status word moves under the task name. |

## Writing

- Tasks start with a verb: "Add your employees", "Upload documents", "Check and send".
- Hints say how far or what is missing: "12 of 40 employees added", "Finish every task above first".
- Status words are the TaskList's own, from the translation files: never "Done", "Todo" or "Pending".
- The summary counts tasks: "3 of 6 tasks completed".
- Kinyarwanda status words are longer (Ntibiratangira): they wrap under the task on a phone.

## Accessibility

- Each task is one link named by the task; its status and hint are read with it.
- A cannot-start task is text, not a link, so it is not a tab stop.
- The summary is a line of text before the list, read first.
- Group headings follow the page outline (h3 under the page's h2).

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "register an employer" | Task list hub: grouped TaskLists with one summary, each task a short form, Check and send last. |
| "onboarding checklist for a new employer" | Task list hub: the tasks in words with their status, help beside the list. |
| "join Ejo Heza" | Task list hub on a phone, in Kinyarwanda, one TaskList. |
| "application with many documents to upload" | Task list hub with one task per document group, Upload documents in progress with a hint. |
| "what do I still need to do for my claim" | A TaskList under the claim's header (Record detail) when it is part of a record; a Task list hub when it is the whole page. |

## Good examples

### Grouped tasks with one summary

```tsx
import { TaskList, TaskListItem, TaskListSummary } from "@/components/ui/task-list";

export function RegistrationHub() {
  return (
    <div className="flex flex-col gap-32">
      <TaskListSummary completed={3} total={6} />
      <TaskList title="Your company" titleAs="h3" showSummary={false}>
        <TaskListItem href="/register/company" title="Company details" status="completed" />
        <TaskListItem href="/register/bank" title="Bank account for contributions" status="completed" />
      </TaskList>
      <TaskList title="Your employees" titleAs="h3" showSummary={false}>
        <TaskListItem href="/register/employees" title="Add your employees" status="in-progress" hint="12 of 40 employees added" />
      </TaskList>
    </div>
  );
}
```

### Check and send, the last task

```tsx
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function SendTask({ ready }: { ready: boolean }) {
  return (
    <TaskList title="Send" titleAs="h3" showSummary={false}>
      {ready ? (
        <TaskListItem href="/register/check" title="Check and send" status="not-started" hint="Everything is ready. Check your answers, then send." />
      ) : (
        <TaskListItem title="Check and send" status="cannot-start" hint="Finish every task above first" />
      )}
    </TaskList>
  );
}
```

### Saved, and how long it stays open

```tsx
import { Alert } from "@/components/ui/alert";

export function Saved() {
  return (
    <Alert variant="info" title="Saved on 27 November 2026">
      Your registration stays open for 30 days, until 27 December 2026.
    </Alert>
  );
}
```

### A task sent back

```tsx
import { Alert } from "@/components/ui/alert";
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function SentBack() {
  return (
    <div className="flex flex-col gap-16">
      <Alert variant="warning" title="RSSB asked you to change one task">
        The TIN certificate is not readable. Upload a clearer copy by 10 December 2026.
      </Alert>
      <TaskList title="Your employees" titleAs="h3" showSummary={false}>
        <TaskListItem href="/register/documents" title="Upload documents" status="in-progress" hint="Upload a clearer TIN certificate" />
      </TaskList>
    </div>
  );
}
```

## Bad examples, with the fix

### Tasks as checkboxes with a Submit on the hub

```tsx bad unknown-value
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function Wrong() {
  return (
    <>
      <Checkbox label="Company details" checked disabled />
      <Checkbox label="Employees" />
      <Button variant="success">Submit</Button>
    </>
  );
}
```

Fix: TaskList and TaskListItem with the status in words; sending is the Check and send task (`pattern/hub-hand-built-list`, `pattern/hub-submit-on-hub`).

### A locked task hidden, the rest in a Stepper (review only)

```tsx bad
import { Stepper } from "@/components/ui/stepper";

export function InOrder() {
  return <Stepper steps={[{ label: "Company" }, { label: "Bank" }, { label: "Employees" }]} current={2} />;
}
```

Fix: tasks that can be done in any order are a TaskList; Check and send stays visible as cannot-start with its hint (`pattern/hub-stepper-for-any-order`, `pattern/hub-hidden-locked`).
