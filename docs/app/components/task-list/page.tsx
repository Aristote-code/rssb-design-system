import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { AllDone } from "./_examples/all-done";
import { ClaimStillToDo } from "./_examples/claim-todo";
import { EjoHezaRegistration } from "./_examples/ejo-heza";
import { GroupedTasks } from "./_examples/grouped";
import { EmployerOnboarding } from "./_examples/hero";
import { TaskHints } from "./_examples/hints";
import { TaskStatuses } from "./_examples/statuses";
import { TaskListRw } from "./_examples/translated";
import { TaskListFr } from "./_examples/translated-fr";

export const metadata: Metadata = { title: "Task list" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "task-list", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/").trimEnd();
}

const usageCode = `import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function RegisterCompany() {
  return (
    <TaskList title="Register your company">
      <TaskListItem href="/register/company" title="Company details" status="completed" />
      <TaskListItem href="/register/employees" title="Add your employees" status="in-progress" />
      <TaskListItem title="Check and send" status="cannot-start" hint="Finish every task above first" />
    </TaskList>
  );
}`;

export default function TaskListPage() {
  const examples: ComponentExample[] = [
    {
      id: "statuses",
      title: "Statuses",
      notes: [
        <><Code>status</Code>: not started (primary Badge), in progress (warning), completed (success), each with its dot; cannot start yet is the words in text-muted and the name is not a link.</>,
      ],
      a11y: "Each link is described by its hint and its status, so a screen reader reads \"Bank account, Completed\".",
      code: source("statuses"),
      render: (
        <ExampleWidth id="statuses" width="form">
          <TaskStatuses />
        </ExampleWidth>
      ),
    },
    {
      id: "hints",
      title: "Hints",
      notes: [<><Code>hint</Code> says what the task needs, or why it cannot start yet.</>],
      code: source("hints"),
      render: (
        <ExampleWidth id="hints" width="form">
          <TaskHints />
        </ExampleWidth>
      ),
    },
    {
      id: "grouped",
      title: "Tasks in groups",
      notes: [
        <>Many tasks split under headings: one <Code>TaskListSummary</Code> over every group, and <Code>showSummary={"{false}"}</Code> on each list.</>,
      ],
      code: source("grouped"),
      render: (
        <ExampleWidth id="grouped" width="form">
          <GroupedTasks />
        </ExampleWidth>
      ),
    },
    {
      id: "all-done",
      title: "Every task completed",
      notes: ["The send Button comes under the list; keep it enabled and say on submit what is still missing."],
      code: source("all-done"),
      render: (
        <ExampleWidth id="all-done" width="form">
          <AllDone />
        </ExampleWidth>
      ),
    },
    {
      id: "ejo-heza",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Member: join Ejo Heza",
      notes: ["Registration for long-term savings, each part done when the member has the details to hand."],
      code: source("ejo-heza"),
      render: (
        <ExampleWidth id="ejo-heza" width="form">
          <EjoHezaRegistration />
        </ExampleWidth>
      ),
    },
    {
      id: "claim-todo",
      title: "Member: what you still need to do on a claim",
      notes: [<>On a claim's page, an h3 under the claim's own heading (<Code>titleAs=&quot;h3&quot;</Code>).</>],
      code: source("claim-todo"),
      render: (
        <ExampleWidth id="claim-todo" width="form">
          <ClaimStillToDo />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: [<><Code>text</Code> gives the status words and the summary from the translation files.</>],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <TaskListRw />
        </ExampleWidth>
      ),
    },
    {
      id: "translated-fr",
      title: "French",
      code: source("translated-fr"),
      render: (
        <ExampleWidth id="translated-fr" width="form">
          <TaskListFr />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="task-list"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <EmployerOnboarding />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/register/page.tsx",
        code: usageCode,
        intro: "Use a Task list when someone must finish several tasks before they can send something, in any order they like: an employer's registration, joining Ejo Heza, the documents a claim still needs.",
        guidance: [
          "Tasks people must do in a set order, one screen after another, are a Form wizard with a Stepper.",
          "Name each task by what it is (\"Company details\") or what to do (\"Add your employees\"); a hint says what it needs.",
          "A task that waits for another is cannot-start, with the reason in its hint; it is not a link.",
          "Keep the send Button enabled under the list and explain on submit what is still to do.",
        ],
      }}
      examples={examples}
    />
  );
}
