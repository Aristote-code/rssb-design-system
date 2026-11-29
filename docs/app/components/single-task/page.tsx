import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { LifeCertificate } from "./_examples/desktop";
import { LifeCertificatePhone } from "./_examples/phone";
import { TaskLoading, TaskNoAccess, TaskNothingDue, TaskOverdue, TaskPhotoRejected } from "./_examples/states";

export const metadata: Metadata = { title: "Single-task flow" };

const ID = "single-task";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Single-task flow",
  purpose: "One thing a person must do, on one page, with one button: a pensioner's life certificate, confirming a phone number, accepting a decision.",
  layout: { code: "L5", name: "Form or wizard", anchor: "l5-form" },
  examples: [
    {
      id: "pensioner",
      title: "Member: life certificate at 1280",
      notes: [
        "Why and by when come first (an Alert), then the one input (a photo of the face), the declaration the pensioner confirms and one Send button. The other way to do it, a branch visit, sits beside the task.",
        "Press Send life certificate with nothing done: both errors show. Add a photo and tick the box, then Send: the page becomes the Confirmation.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="pensioner" width="full">
          <Screen id="single-desktop" variant="member" current="home">
            <LifeCertificate />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "pensioner-phone",
      title: "Member: the same task in Kinyarwanda at 390",
      notes: ["Most pensioners do it on a phone in Kinyarwanda: the longer words wrap, the camera opens the front lens, the branch visit is a link under the task, Send stays in the sticky footer."],
      code: src("phone"),
      render: (
        <ExampleWidth id="pensioner-phone" width="form">
          <Phone id="single-phone" variant="member" current="home">
            <LifeCertificatePhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/single-task-stepper", check: "lint", text: <>Don&apos;t wrap one task in a Stepper or a FormWizard: one page, one heading, one button. More than one screen of questions is the Form or wizard pattern.</> },
    { rule: "pattern/single-task-two-primaries", check: "lint", text: <>Don&apos;t offer two primary Buttons: Send is the one; the other way to do it is a link or a link Button.</> },
    { rule: "pattern/single-task-no-why", check: "review", text: <>Don&apos;t ask without saying why and by when: an Alert at the top with the date and what happens if it is late.</> },
    { rule: "pattern/single-task-no-alternative", check: "review", text: <>Don&apos;t leave out the other way to do it (a branch visit, a call): people who cannot use the camera must still finish.</> },
    { rule: "pattern/single-task-upload-for-camera", check: "lint", text: <>Don&apos;t ask for a photo with a FileUpload: PhotoCapture with the right <Code>frame</Code> and <Code>facing</Code> opens the camera and still lets people choose a file.</> },
    { rule: "pattern/single-task-switch-consent", check: "lint", text: <>Don&apos;t take the declaration with a Switch: it is a Checkbox the person ticks, checked on Send.</> },
    { rule: "pattern/single-task-disabled-send", check: "lint", text: <>Don&apos;t disable Send until the task is done: Send always works and shows what is missing beside each part.</> },
    { rule: "pattern/single-task-modal", check: "review", text: <>Don&apos;t run the task in a Modal over the home page: it is its own page with a way back; only a quick confirmation of a single value may be a Modal.</> },
    { rule: "pattern/single-task-dead-end", check: "review", text: <>Don&apos;t end on the form: the Confirmation says what happens next and when the task is due again.</> },
    { rule: "pattern/single-task-up-to-date-form", check: "review", text: <>Don&apos;t show the form when nothing is due: say it is up to date and until when, with no button.</> },
    { rule: "pattern/single-task-english-only", check: "review", text: <>Don&apos;t ship the task in English only: members read Kinyarwanda first; every word, the camera&apos;s included, comes from the translation files.</> },
    { rule: "pattern/single-task-blame", check: "review", text: <>Don&apos;t blame the person when a photo is rejected: say what we could not see and how to take a better one.</> },
  ],
  dos: [
    "Put the task's verb in the title: \"Send your life certificate\".",
    "Say what the person keeps by doing it (their pension paid on the 5th).",
    "Use the person's name in the declaration they confirm.",
    "Link the task from the home page's task Card or Alert, never only from a menu.",
    "Pause and explain, never delete, when the task is overdue.",
  ],
  anatomy: [
    { part: "PageHeader", what: "Back to Home, the task as a verb, why it is asked in the description." },
    { part: "Alert (warning)", what: "The due date and what happens if it is late. Error once it is overdue." },
    { part: "The one input", what: "PhotoCapture (frame face, facing user) for a life certificate; one field for a confirmation." },
    { part: "Checkbox", what: "The declaration, in the first person, with the person's name." },
    { part: "ActionFooter", what: "One primary Button with the verb; sticky on a phone." },
    { part: "Card or link (the other way)", what: "Beside the task on a wide screen, under it on a phone: Book a branch visit." },
    { part: "Confirmation", what: "Replaces the page: what happens next and when the task is due again." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton of the header and the input.", example: { id: "state-loading", title: "Loading", code: src("states", "TaskLoading"), render: <ExampleWidth id="state-loading" width="form"><TaskLoading /></ExampleWidth> } },
    { state: "Empty", what: "Nothing due: an EmptyState with a success icon, when it was received and when the next one is due; no button.", example: { id: "state-empty", title: "Up to date", code: src("states", "TaskNothingDue"), render: <ExampleWidth id="state-empty" width="form"><TaskNothingDue /></ExampleWidth> } },
    { state: "No results", what: "Not on this page: a single task has no search." },
    { state: "Error", what: "The photo could not be used: PhotoCapture's error says what we could not see and how to retake it.", example: { id: "state-error", title: "Photo not clear", code: src("states", "TaskPhotoRejected"), render: <ExampleWidth id="state-error" width="form"><TaskPhotoRejected /></ExampleWidth> } },
    { state: "Permission denied", what: "Someone else's account: an EmptyState with NoAccessIllustration and the way a relative can help.", example: { id: "state-no-access", title: "Not the pensioner", code: src("states", "TaskNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><TaskNoAccess /></ExampleWidth> } },
    { state: "Overdue", what: "An Alert error above the task: payments paused, and that sending it now pays what was missed.", example: { id: "state-overdue", title: "Overdue", code: src("states", "TaskOverdue"), render: <ExampleWidth id="state-overdue" width="form"><TaskOverdue /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The task and the other way side by side; the footer under the task." },
    { width: "640 to 1023", what: "The other way moves under the task." },
    { width: "Below 640", what: "One column; the other way is a line of text with a link; Send alone, full width, in the sticky footer." },
  ],
  writing: [
    "The title is the task: \"Send your life certificate\", not \"Life certificate\".",
    "The due line says the date and the effect: \"If we do not have it by then, your pension payments pause\".",
    "The declaration is first person: \"I am Niyonsaba Jean Paul, and this photo is of me\".",
    "Errors say what to do: \"Take a photo of your face\", \"Confirm that the photo is of you\".",
    "Kinyarwanda runs about a third longer: nothing has a fixed width, and Send keeps its full verb.",
  ],
  a11y: [
    "PhotoCapture has a label, works without a camera (choose a file), and announces when a photo is added or removed.",
    "Each error is linked to its part and read on Send.",
    "The page's lang is the person's language; a phrase in another language is wrapped with its own lang.",
    "The Confirmation's title takes focus when it replaces the form.",
  ],
  prompts: [
    { prompt: "life certificate for pensioners", build: "Single-task flow: Alert with the due date, PhotoCapture (face), the declaration Checkbox, Send, the branch visit beside it, Confirmation." },
    { prompt: "confirm my phone number", build: "Single-task flow with one PhoneInput and an OtpInput step on the same page, Send code then Confirm." },
    { prompt: "accept a benefit decision", build: "Single-task flow: the decision in a DescriptionList, the declaration Checkbox, Accept decision; Appeal as the other way." },
    { prompt: "pensioner proof of life page", build: "Single-task flow in Kinyarwanda first, with the home visit for people who cannot travel." },
    { prompt: "one step task page", build: "Single-task flow: one heading, one input, one primary Button; never a Stepper." },
  ],
};

export default function SingleTaskPage() {
  return <PatternDocPage pattern={pattern} />;
}
