import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Phone, Screen } from "../_patterns/shell";
import { EmployerRegistrationHub } from "./_examples/desktop";
import { EjoHezaJoinPhone } from "./_examples/phone";
import { HubLoading, HubNoAccess, HubReady, HubReturned, HubSaveFailed } from "./_examples/states";

export const metadata: Metadata = { title: "Task list hub" };

const ID = "task-list-hub";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Task list hub",
  purpose: "A long application split into tasks people finish in any order and over several days, then check and send: employer registration, joining Ejo Heza, a claim that needs several documents.",
  layout: { code: "L5", name: "Form or wizard", anchor: "l5-form" },
  examples: [
    {
      id: "employer",
      title: "Employer: registration hub at 1280",
      notes: [
        "One summary line counts the tasks; the tasks are grouped by what they are about; each row is a link with its status as a word. Check and send cannot start until the rest are done, and says why.",
        "Help sits beside the list. Each task is its own short form (Form or wizard) that comes back here when saved.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="employer" width="full">
          <Screen id="hub-desktop" variant="employer" current="dashboard">
            <EmployerRegistrationHub />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "member-phone",
      title: "Member: joining Ejo Heza in Kinyarwanda at 390",
      notes: ["One TaskList with its own summary, the status words from the translation files, every row a full-width target."],
      code: src("phone"),
      render: (
        <ExampleWidth id="member-phone" width="form">
          <Phone id="hub-phone" variant="member" current="home">
            <EjoHezaJoinPhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/hub-stepper-for-any-order", check: "review", text: <>Don&apos;t force a Stepper on tasks that can be done in any order: a TaskList; a Stepper only when each step needs the one before.</> },
    { rule: "pattern/hub-hand-built-list", check: "lint", text: <>Don&apos;t build the list from Cards, ListRowCards or checkboxes: TaskList and TaskListItem (whole row is the link, status in words).</> },
    { rule: "pattern/hub-status-colour", check: "review", text: <>Don&apos;t show a task&apos;s status by an icon or colour alone: the TaskListItem prints the word (Not started, In progress, Completed).</> },
    { rule: "pattern/hub-hidden-locked", check: "review", text: <>Don&apos;t hide a task that cannot start yet: it stays in the list with <em>cannot-start</em> and a hint saying what must happen first.</> },
    { rule: "pattern/hub-disabled-link", check: "lint", text: <>Don&apos;t give a cannot-start task a link or a disabled Button: leave out its <em>href</em>.</> },
    { rule: "pattern/hub-submit-on-hub", check: "review", text: <>Don&apos;t put a Submit Button on the hub: sending is the last task, Check and send, which opens the review page.</> },
    { rule: "pattern/hub-all-in-one-page", check: "review", text: <>Don&apos;t put every task&apos;s questions on the hub: each task is its own short form that returns to the hub when saved.</> },
    { rule: "pattern/hub-no-summary", check: "review", text: <>Don&apos;t leave the person to count: one summary line (&quot;3 of 6 tasks completed&quot;), above the list or the groups.</> },
    { rule: "pattern/hub-many-summaries", check: "lint", text: <>Don&apos;t repeat the summary in every group: one TaskListSummary, and <em>showSummary=&#123;false&#125;</em> on each grouped TaskList.</> },
    { rule: "pattern/hub-lost-progress", check: "review", text: <>Don&apos;t lose finished tasks when the person leaves: say that tasks are saved and how long the application stays open.</> },
    { rule: "pattern/hub-too-many-tasks", check: "review", text: <>Don&apos;t list more than about ten tasks: group them under headings, or split the application.</> },
    { rule: "pattern/hub-help-in-list", check: "review", text: <>Don&apos;t put help or links that are not tasks inside the TaskList: help sits beside the list (a Card) or under it.</> },
  ],
  dos: [
    "Name each task by what the person does: \"Add your employees\", not \"Employees\".",
    "Give an in-progress task a hint with how far it is: \"12 of 40 employees added\".",
    "Group tasks under a heading by what they are about when there are more than five.",
    "When RSSB sends a task back, put it back in progress with what to change.",
    "Make Check and send a link once every other task is completed.",
  ],
  anatomy: [
    { part: "PageHeader", what: "The application's name as a verb (Register your company) and that tasks are saved." },
    { part: "Alert (info)", what: "When it was saved and how long the application stays open; a warning when RSSB sent a task back." },
    { part: "TaskListSummary", what: "One line: how many tasks are completed, above the groups." },
    { part: "TaskList (per group)", what: "A heading and TaskListItems: the task, its status word, a hint; cannot-start without a link." },
    { part: "TaskList (Send)", what: "Check and send, the last task; it opens the review page (the Form or wizard's review step)." },
    { part: "Card (beside)", what: "Help: a phone number and a guide; never a task." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton of the summary line and the rows.", example: { id: "state-loading", title: "Loading", code: src("states", "HubLoading"), render: <ExampleWidth id="state-loading" width="form"><HubLoading /></ExampleWidth> } },
    { state: "Empty", what: "Nothing started: every task Not started and the summary says 0 of 6; no separate empty state, the list is the way in." },
    { state: "No results", what: "Not on this page: a task list has no search." },
    { state: "Error", what: "A task could not save: an assertive Alert, the work kept on the device, the task in progress.", example: { id: "state-error", title: "Not saved", code: src("states", "HubSaveFailed"), render: <ExampleWidth id="state-error" width="form"><HubSaveFailed /></ExampleWidth> } },
    { state: "Permission denied", what: "Someone who did not start the registration: an EmptyState with NoAccessIllustration naming who can continue.", example: { id: "state-no-access", title: "Not your registration", code: src("states", "HubNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><HubNoAccess /></ExampleWidth> } },
    { state: "Ready to send", what: "Every task completed: Check and send becomes a link with a hint.", example: { id: "state-ready", title: "Ready to send", code: src("states", "HubReady"), render: <ExampleWidth id="state-ready" width="form"><HubReady /></ExampleWidth> } },
    { state: "Sent back", what: "An Alert warning with what to change, and that task back in progress with a hint.", example: { id: "state-returned", title: "Sent back", code: src("states", "HubReturned"), render: <ExampleWidth id="state-returned" width="form"><HubReturned /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The task groups and the help Card side by side." },
    { width: "640 to 1023", what: "The help Card moves under the list." },
    { width: "Below 640", what: "One list, each row full width; the status word moves under the task name." },
  ],
  writing: [
    "Tasks start with a verb: \"Add your employees\", \"Upload documents\", \"Check and send\".",
    "Hints say how far or what is missing: \"12 of 40 employees added\", \"Finish every task above first\".",
    "Status words are the TaskList's own, from the translation files: never \"Done\", \"Todo\" or \"Pending\".",
    "The summary counts tasks: \"3 of 6 tasks completed\".",
    "Kinyarwanda status words are longer (Ntibiratangira): they wrap under the task on a phone.",
  ],
  a11y: [
    "Each task is one link named by the task; its status and hint are read with it.",
    "A cannot-start task is text, not a link, so it is not a tab stop.",
    "The summary is a line of text before the list, read first.",
    "Group headings follow the page outline (h3 under the page's h2).",
  ],
  prompts: [
    { prompt: "register an employer", build: "Task list hub: grouped TaskLists with one summary, each task a short form, Check and send last." },
    { prompt: "onboarding checklist for a new employer", build: "Task list hub: the tasks in words with their status, help beside the list." },
    { prompt: "join Ejo Heza", build: "Task list hub on a phone, in Kinyarwanda, one TaskList." },
    { prompt: "application with many documents to upload", build: "Task list hub with one task per document group, Upload documents in progress with a hint." },
    { prompt: "what do I still need to do for my claim", build: "A TaskList under the claim's header (Record detail) when it is part of a record; a Task list hub when it is the whole page." },
  ],
};

export default function TaskListHubPage() {
  return <PatternDocPage pattern={pattern} />;
}
