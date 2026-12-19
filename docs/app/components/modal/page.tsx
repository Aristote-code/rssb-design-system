import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable, type PropRow } from "@/components/docs/PropsTable";
import { Code } from "@/components/docs/Typography";
import { PayContribution } from "./_examples/action-error";
import { ApproveClaim } from "./_examples/approve-note";
import { AssignCase } from "./_examples/assign-case";
import { DeleteDrafts } from "./_examples/bulk-delete";
import { UploadPayroll } from "./_examples/bulk-upload";
import { QuickSearch } from "./_examples/command-menu";
import { PreviewStatement } from "./_examples/document-preview";
import { ExportContributions } from "./_examples/export-download";
import { ConfirmPassword } from "./_examples/password-confirm";
import { PhoneApproval } from "./_examples/phone-approval";
import { EvidencePhotos } from "./_examples/photo-carousel";
import { ProfilePhoto } from "./_examples/profile-photo";
import { RejectClaim } from "./_examples/reject-reason";
import { RequestDocuments } from "./_examples/request-documents";
import { ReviewClaim } from "./_examples/review-submit";
import { ShareStatement } from "./_examples/share-link";
import { ClaimSubmitted } from "./_examples/success";
import { PaymentResults } from "./_examples/result";
import { UploadMedicalReport } from "./_examples/upload-document";
import { SignOut } from "./_examples/basic";
import { CancelPaymentInstruction } from "./_examples/busy";
import { PaymentReminders } from "./_examples/centred";
import { DeleteDraftClaim } from "./_examples/destructive";
import { ChangePhoneNumber } from "./_examples/form";
import { ClaimRowDelete } from "./_examples/from-menu";
import { RemoveDependant } from "./_examples/hero";
import { SessionEnding } from "./_examples/hide-close";
import { SubmitDeclaration } from "./_examples/irreversible";
import { ConfirmDependant } from "./_examples/media";
import { SavingsTerms } from "./_examples/scrolling";
import { ReviewDeclaration } from "./_examples/size-lg";
import { CreateVoucher } from "./_examples/size-md";
import { DownloadStatement } from "./_examples/size-sm";
import { LeaveDeclaration } from "./_examples/title-only";
import { RemoveDependantTranslated } from "./_examples/translated";
import { ClaimNote } from "./_examples/unsaved";
import { ConfirmWithCode } from "./_examples/verification-code";
import { LinkBankAccount } from "./_examples/with-icon";

export const metadata: Metadata = { title: "Modal" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "modal", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The other parts' props, from the generated spec (specs/modal.spec.json "parts"). */
type Part = { name: string; description: string; props: { name: string; type: string; default: unknown; required: boolean; description: string }[] };
const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "modal.spec.json"), "utf8")) as { parts: Part[] };
const fmt = (v: unknown) => (v === null || v === undefined ? undefined : typeof v === "string" ? `"${v}"` : String(v));
const rowsOf = (p: Part): PropRow[] =>
  p.props.map((x) => ({ prop: x.name, type: x.type.split(" | "), ...(fmt(x.default) ? { default: fmt(x.default) } : {}), required: x.required, description: x.description }));

const usageCode = `import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@/components/ui/modal";

export function RemoveDependant({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="destructive" leadingIcon="user-remove">Remove dependant</Button>
      </ModalTrigger>
      <ModalContent role="alertdialog">
        <ModalHeader icon="user-remove" iconTone="error">
          <ModalTitle>Remove dependant?</ModalTitle>
          <ModalDescription>{name} will lose medical cover at the end of this month.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Keep dependant</Button>
          </ModalClose>
          <ModalClose>
            <Button variant="destructive-confirm" onClick={onRemove}>Remove dependant</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}`;

const fit = (id: string, node: ReactNode) => (
  <ExampleWidth id={id} width="fit">
    {node}
  </ExampleWidth>
);

const UPLOADING = { id: "uploading", title: "Uploading" };
const CONFIRMING = { id: "confirming", title: "Confirming and finishing" };
const DECISIONS = { id: "decisions", title: "Decisions" };
const SECURITY = { id: "sharing-and-security", title: "Sharing and security" };
const VIEWING = { id: "viewing", title: "Viewing" };
const SEARCH = { id: "search", title: "Search" };

export default function ModalPage() {
  const examples: ComponentExample[] = [
    /* ---- Basics ---- */
    {
      id: "basic",
      title: "Basic",
      notes: [
        "A title, one sentence that says what happens, and two actions. The title is a question with the action's verb; the buttons repeat the verb (Stay signed in, Sign out), never OK, Yes or Confirm alone.",
        "The safe action comes first in the DOM, the primary last: at sm the two share the width; on a phone they stack with the primary on top.",
      ],
      code: source("basic"),
      render: fit("basic", <SignOut />),
    },
    {
      id: "title-only",
      title: "Title only",
      notes: "Leave out ModalDescription when the title says it all. aria-describedby is then left off the dialog.",
      code: source("title-only"),
      render: fit("title-only", <LeaveDeclaration />),
    },
    {
      id: "with-icon",
      title: "With icon",
      notes: [
        <>
          <Code>icon</Code> on ModalHeader draws an RSSB icon above the title in two shells: a 64 tinted circle around a 32 solid circle in the tone, with a 16 bold (solid) icon. Use it
          when the icon helps people recognise the subject (a bank, an SMS); it is decorative.
        </>,
      ],
      code: source("with-icon"),
      render: fit("with-icon", <LinkBankAccount />),
    },

    /* ---- Sizes ---- */
    {
      id: "size-sm",
      title: "Small",
      notes: [
        <>
          <Code>size=&quot;sm&quot;</Code> (the default), 440 wide: confirmations and one or two fields. Centred, with the buttons stacked full width: the safe one on
          top, the main action last.
        </>,
        "A modal with a field ignores clicks on the scrim, so a stray click never throws away what was typed; Escape, Cancel and the close button still close it.",
      ],
      code: source("size-sm"),
      render: fit("size-sm", <DownloadStatement />),
    },
    {
      id: "size-md",
      title: "Medium",
      notes: (
        <>
          <Code>size=&quot;md&quot;</Code>, 576 wide: a short form or a summary to act on, such as a member&apos;s details before creating a voucher, shown in a
          grey inset panel. Centred, with the two buttons sharing the width.
        </>
      ),
      code: source("size-md"),
      render: fit("size-md", <CreateVoucher />),
    },
    {
      id: "size-lg",
      title: "Large",
      notes: (
        <>
          <Code>size=&quot;lg&quot;</Code>, 640 wide: a small table or a breakdown to check before submitting. Anything bigger, or anything with several steps,
          is a page.
        </>
      ),
      code: source("size-lg"),
      render: fit("size-lg", <ReviewDeclaration />),
    },

    /* ---- Roles ---- */
    {
      id: "destructive",
      title: "Destructive confirmation",
      notes: [
        <>
          <Code>role=&quot;alertdialog&quot;</Code> for an action that deletes or removes something. It has no close button and ignores scrim clicks; focus
          opens on the first button, Keep claim, so Enter never deletes by accident, and Escape keeps the claim.
        </>,
        <>
          The confirm button is <Code>destructive-confirm</Code> and repeats the title&apos;s words. The description names the thing and says it cannot be undone.
          The icon uses <Code>iconTone=&quot;error&quot;</Code>.
        </>,
      ],
      code: source("destructive"),
      render: fit("destructive", <DeleteDraftClaim />),
    },
    {
      id: "irreversible",
      title: "Irreversible confirmation",
      notes: (
        <>
          An alertdialog without red: the action loses nothing but cannot be changed afterwards (submitting a declaration). The primary button stays
          primary; the safe choice still comes first and gets focus.
        </>
      ),
      code: source("irreversible"),
      render: fit("irreversible", <SubmitDeclaration />),
    },

    /* ---- Header and alignment ---- */
    {
      id: "centred",
      title: "Centred notice",
      notes: [
        <>
          <Code>align=&quot;center&quot;</Code> with an icon: a notice that asks a decision. Title, text and buttons are centred and the buttons share the
          width.
        </>,
        "Always two labelled choices (Not now, Turn on reminders): never a single Got it, and never for a destructive action.",
      ],
      code: source("centred"),
      render: fit("centred", <PaymentReminders />),
    },
    {
      id: "media",
      title: "About a person",
      notes: (
        <>
          The icon stays at the top, as on every modal; the person is shown in the grey inset panel with their Avatar, relationship and the details to
          check before acting.
        </>
      ),
      code: source("media"),
      render: fit("media", <ConfirmDependant />),
    },
    /* ---- Body ---- */
    {
      id: "form",
      title: "Form",
      notes: [
        "Wrap the header, body and footer in a form (className contents keeps the modal's layout) so Enter submits. Focus opens on the first field.",
        "Check the field on submit and keep the modal open with the error under the field; close it only once the change is saved, then confirm it on the page.",
      ],
      code: source("form"),
      render: fit("form", <ChangePhoneNumber />),
    },
    {
      id: "scrolling",
      title: "Long content",
      notes: [
        "The modal never grows past the viewport minus 32 above and below (16 on a phone). A taller ModalBody scrolls on its own between two border-default lines while the title and the actions stay in view.",
        "A scrolling body becomes a focusable region, so keyboard users can scroll it; give it an aria-label.",
      ],
      code: source("scrolling"),
      render: fit("scrolling", <SavingsTerms />),
    },
    {
      id: "verification-code",
      title: "Verification code",
      notes: "A one-time code before a sensitive change: an OtpInput in the body, the code's purpose in the description. Confirm stays disabled until the code is complete.",
      code: source("verification-code"),
      render: fit("verification-code", <ConfirmWithCode />),
    },

    /* ---- States ---- */
    {
      id: "busy",
      title: "Busy",
      notes: [
        <>
          While the action runs, the confirm button shows <Code>loading</Code> and keeps focus, the safe button is disabled, and{" "}
          <Code>dismissible={"{false}"}</Code> stops Escape and scrim clicks and disables the close button. The modal closes when the action is done and
          the page says what changed.
        </>,
      ],
      code: source("busy"),
      render: fit("busy", <CancelPaymentInstruction />),
    },
    {
      id: "action-error",
      title: "Error",
      notes: [
        "When the action fails, the modal stays open. The message says what went wrong and what to do, in text-error with the status-error icon, above the actions in a role=\"alert\" region; the primary button becomes Try again.",
        "Errors in fields go under the field instead (see Form).",
      ],
      a11y: "The alert is announced as it appears; focus stays on the button that was pressed.",
      code: source("action-error"),
      render: fit("action-error", <PayContribution />),
    },
    {
      id: "unsaved",
      title: "Unsaved changes",
      notes: [
        <>
          On a form with changes, Escape and Cancel ask first: <Code>onEscapeKeyDown</Code> calls <Code>event.preventDefault()</Code> and the same modal
          switches to Discard your note? as an alertdialog. One modal at a time: the question replaces the content, never a second modal on top.
        </>,
      ],
      code: source("unsaved"),
      render: fit("unsaved", <ClaimNote />),
    },

    /* ---- In context ---- */
    {
      id: "from-menu",
      title: "From a menu item",
      notes: [
        <>
          A destructive Dropdown menu item opens the confirmation. The modal is controlled (<Code>open</Code>, <Code>onOpenChange</Code>) and has no ModalTrigger;
          focus goes back to the menu button when it closes.
        </>,
      ],
      code: source("from-menu"),
      render: fit("from-menu", <ClaimRowDelete />),
    },
    {
      id: "translated",
      title: "Translated",
      notes: [
        <>
          French and Kinyarwanda labels run longer: titles and text wrap, and footer buttons that do not fit side by side stack. Set <Code>lang</Code> on the
          content when it differs from the page, and translate the close button&apos;s name with <Code>text.close</Code>.
        </>,
      ],
      code: source("translated"),
      render: fit("translated", <RemoveDependantTranslated />),
    },

    /* ---- Patterns, grouped by what the person is doing ---- */
    {
      section: UPLOADING,
      id: "upload-document",
      title: "Upload a document",
      notes: [
        "A FileUpload in the body; each file is a row with its own progress, Cancel while it goes, Remove once it is done or failed, and Try again after an error. Choosing another file replaces it. The main button stays disabled until a file has uploaded.",
        "Too large or the wrong type: FileUpload refuses the file and says why under the zone, before anything is sent. A lost connection: the row shows the reason and Try again (in this demo, a file over 5 MB fails once).",
        "Cancel, Escape and the close button stop the upload and close at once, without asking: nothing was saved yet.",
      ],
      code: source("upload-document"),
      render: fit("upload-document", <UploadMedicalReport />),
    },
    {
      section: UPLOADING,
      id: "bulk-upload",
      title: "Bulk upload with results",
      notes: [
        "Three steps in one modal: choose the CSV, a ProgressBar while the rows are checked (the count of rows as its value), then the results: a summary in the subtle Card and an ErrorSummary listing the rows to fix, with Download error report and Upload again.",
        <>
          While the check runs, every way out (Escape, the close button, Cancel) asks <q>Stop upload?</q> in the same modal as an alertdialog; Keep uploading is
          the safe choice, first and focused, and Escape picks it.
        </>,
        "Partial success uses the warning tone: something still needs the person. A run with no errors goes straight to the success pattern.",
      ],
      code: source("bulk-upload"),
      render: fit("bulk-upload", <UploadPayroll />),
    },
    {
      section: UPLOADING,
      id: "profile-photo",
      title: "Profile photo with crop",
      notes: [
        "Opens on the current photo in a square crop area with the round frame the avatar will use; drag the photo, or focus the area and use the arrow keys, and zoom with the two Buttons (or + and -). Choose another photo swaps in a FileUpload.",
        "Save photo draws the circle's square at 256 and the page shows the new Avatar. The crop area is built in this example from RSSB parts: RSSB has no image cropper or slider component yet (RSSB-GAP).",
      ],
      code: source("profile-photo"),
      render: fit("profile-photo", <ProfilePhoto />),
    },

    {
      section: CONFIRMING,
      id: "review-submit",
      title: "Review before submitting",
      notes: [
        "The last check before an irreversible submit: an alertdialog with the summary in the subtle Card, the amount first in heading-3 (it is what people check most), then a two-column DescriptionList.",
        "Edit claim comes first and has focus; it goes back to the form with everything kept. Submit claim shows loading and the modal cannot be dismissed while it runs.",
      ],
      code: source("review-submit"),
      render: fit("review-submit", <ReviewClaim />),
    },
    {
      section: CONFIRMING,
      id: "success",
      title: "Success",
      notes: [
        <>
          <Code>iconTone=&quot;success&quot;</Code> for something that is done (claim submitted, payment approved). The tone rule still holds: the icon is green but the main
          button stays primary (Done). The reference number sits in the subtle Card with a Copy button.
        </>,
        "Copy shows a Copied toast and turns the button into Copied for 2 seconds. The page behind a modal is hidden from screen readers, so a status inside the modal says it too.",
      ],
      code: source("success"),
      render: fit("success", <ClaimSubmitted />),
    },
    {
      section: CONFIRMING,
      id: "result",
      title: "A result",
      notes: [
        <>
          <Code>result</Code> on ModalHeader (<Code>success</Code>, <Code>warning</Code>, <Code>error</Code>) draws the result&apos;s status icon in its
          tone above the title, at the large size. The title says what happened in words (&quot;Payment not made&quot;), so the colour is never the only signal; one
          sentence says what happens next; then the actions. The wash follows the tone: amber for a warning, red for an error; success keeps the brand wash (the green is in the mark). The main button stays primary for every result. No coloured strip.
        </>,
        <>
          A reference number gets its own box with <Code>reference</Code>: the label over the value, which people can select or copy to read out on the phone.
        </>,
        <>
          <Code>celebrate</Code> is for a milestone the person worked for (an application sent, a registration finished): one still spray of confetti around and behind the panel. Never for routine success: a file downloaded or details saved get the tick alone.
        </>,
        "Use a modal result only when the person must acknowledge it before going on (a payment that failed). Otherwise a Toast, or the confirmation page that replaces a finished flow.",
      ],
      a11y: "The status icon is decorative: the title names the modal and says the result; the description is read after it. Focus starts on the first button.",
      code: source("result"),
      render: fit("result", <PaymentResults />),
    },
    {
      section: CONFIRMING,
      id: "phone-approval",
      title: "Waiting on the phone",
      notes: [
        "Mobile money: the person approves on their phone, so the modal waits with a Spinner and the time left, and offers Send again once the request may have been missed. Cancel payment is the only button while waiting.",
        "It then turns into Payment approved (success tone, Done) or The payment request expired (warning tone, Send again), and focus moves to the new main button. The clock is not a live region: screen readers hear the time at each whole minute and at 30 seconds.",
      ],
      code: source("phone-approval"),
      render: fit("phone-approval", <PhoneApproval />),
    },
    {
      section: CONFIRMING,
      id: "bulk-delete",
      title: "Bulk action",
      notes: "The count is in the title and in the destructive button (Delete 12 drafts?, Delete 12 drafts) and the safe button names what stays (Keep drafts), so nobody deletes more than they meant to. Singular and plural come from the count.",
      code: source("bulk-delete"),
      render: fit("bulk-delete", <DeleteDrafts />),
    },

    {
      section: DECISIONS,
      id: "reject-reason",
      title: "Reject with a reason",
      notes: [
        "A required Select of reasons and a note to the member with a character count (required when the reason is Another reason). The member reads the note, so the hint says what to write.",
        "On submit with a gap, an ErrorSummary (heading level 3) appears at the top of the body and takes focus; its links move to each field, and each field shows its own error. The red icon and destructive-confirm match: the decision cannot be taken back.",
      ],
      code: source("reject-reason"),
      render: fit("reject-reason", <RejectClaim />),
    },
    {
      section: DECISIONS,
      id: "approve-note",
      title: "Approve with a note",
      notes: "The claim in the subtle Card and an optional note for the next officer: approving needs no reason, so nothing blocks the primary Approve claim.",
      code: source("approve-note"),
      render: fit("approve-note", <ApproveClaim />),
    },
    {
      section: DECISIONS,
      id: "assign-case",
      title: "Assign a case",
      notes: [
        "A SearchField filters the officers; each officer is a CardSelectable radio with their Avatar, role and a workload Badge (green under 8 open cases, amber from 8, red from 12). One choice, so a RadioGroup: the arrow keys move between officers.",
        "Assign case without a choice keeps the modal open with the group's error. No match says so in the list's place.",
      ],
      code: source("assign-case"),
      render: fit("assign-case", <AssignCase />),
    },
    {
      section: DECISIONS,
      id: "request-documents",
      title: "Request more documents",
      notes: "A CheckboxGroup of the documents (at least one) with a short description each, and the message the member receives. The main button counts what will be asked for (Request 2 documents).",
      code: source("request-documents"),
      render: fit("request-documents", <RequestDocuments />),
    },

    {
      section: SECURITY,
      id: "export-download",
      title: "Export and download",
      notes: [
        "The format as three CardSelectable radios (PDF, CSV, Excel), the period as a DateRangePicker, and what to include as Switches. Download shows loading while the file is made. One question per field; anything more is a page.",
        "The plain Small example (Download statement) is the same task with one field.",
      ],
      code: source("export-download"),
      render: fit("export-download", <ExportContributions />),
    },
    {
      section: SECURITY,
      id: "share-link",
      title: "Share a link",
      notes: "A read-only Input with the link (it selects itself on focus) and a Copy button beside it, when the link expires and who can open it. Turn off link and Done both close.",
      code: source("share-link"),
      render: fit("share-link", <ShareStatement />),
    },
    {
      section: SECURITY,
      id: "password-confirm",
      title: "Confirm with password",
      notes: [
        "Before a sensitive change (the bank account a pension is paid into): one password Input with Show and Hide. A wrong password keeps the modal open, says so under the field, and selects what was typed so it can be retyped.",
        "This demo accepts umurenge-2026; in a product the server checks it. Prefer a code by SMS (Verification code) where the person has a phone on file.",
      ],
      code: source("password-confirm"),
      render: fit("password-confirm", <ConfirmPassword />),
    },
    {
      section: SECURITY,
      id: "hide-close",
      title: "Session about to end",
      notes: [
        <>
          A live countdown in the title, in the warning tone (amber), with Sign out first and Stay signed in last. <Code>hideClose</Code> leaves out the close
          button because the footer already offers both ways out; Escape is Stay signed in. An alertdialog never has a close button either.
        </>,
        "The clock is not a live region: a polite status says the time left at each whole minute and at 30 seconds. At zero the modal turns into You were signed out, with Sign in again focused.",
      ],
      code: source("hide-close"),
      render: fit("hide-close", <SessionEnding />),
    },

    {
      section: VIEWING,
      id: "document-preview",
      title: "Document preview",
      notes: [
        <>
          <Code>size=&quot;xl&quot;</Code> with <Code>align=&quot;start&quot;</Code> and a <Code>DocumentViewer</Code> in the body: a document is read, not decided, so the
          title lines up with the viewer&apos;s toolbar (pages and zoom). Print and Download PDF are in the footer.
        </>,
      ],
      code: source("document-preview"),
      render: fit("document-preview", <PreviewStatement />),
    },
    {
      section: VIEWING,
      id: "photo-carousel",
      title: "Photo carousel",
      notes: "Evidence photos for a claim, one at a time at 16:9 with a caption, Previous and Next with the counter between them (the arrow keys work too). The APG carousel names: the region is Evidence photos, each slide 2 of 3, and the counter is read when it changes. Every photo has alt text that says what it shows.",
      code: source("photo-carousel"),
      render: fit("photo-carousel", <EvidencePhotos />),
    },

    {
      section: SEARCH,
      id: "command-menu",
      title: "Command menu",
      notes: [
        <>
          Search and quick actions are their own component, <Code>CommandMenu</Code>, built on this Modal (lg): a search box, grouped results, the arrow keys and
          Enter, recent searches, an empty state and loading. The Top bar&apos;s search and ⌘K / Ctrl K open it. See the Command menu page.
        </>,
      ],
      code: source("command-menu"),
      render: fit("command-menu", <QuickSearch />),
    },
  ];

  return (
    <ComponentDocPage
      id="modal"
      hero={{ code: source("hero"), render: fit("hero", <RemoveDependant />) }}
      usage={{
        path: "/app/members/remove-dependant.tsx",
        code: usageCode,
        intro:
          "Use a modal for a decision or a short task the person started that needs their full attention: confirming a removal, changing one setting, a code before a sensitive change. Registration, claims with attachments and payments with several steps are pages. For details that keep the page in view, use a Drawer.",
        guidance: [
          <>
            The trigger is an RSSB <Code>Button</Code> inside <Code>ModalTrigger</Code>. The modal holds ModalHeader (ModalTitle, an optional ModalDescription),
            an optional ModalBody, then ModalFooter.
          </>,
          <>
            Destructive or irreversible confirmations use <Code>role=&quot;alertdialog&quot;</Code>: no close button, no scrim dismiss, focus on the safe
            button. Destructive ones end with <Code>destructive-confirm</Code>.
          </>,
          "The title asks the question with the action's verb; the confirm button repeats it (Remove dependant? / Remove dependant). Never OK, Yes, Got it or Confirm alone.",
          "Footer order is reading order: the safe action first, the primary or destructive one last. One primary action per modal.",
          <>
            <Code>size</Code>: sm for confirmations, md for a short form or summary, lg for a small table. Below 640 wide every size docks to the bottom.
          </>,
          "One modal at a time. A second step replaces the content; never open a modal from a modal.",
        ],
      }}
      examples={examples}
      api={
        <div className="flex flex-col gap-24">
          {spec.parts.map((p) => (
            <div key={p.name} className="flex flex-col gap-8">
              <p className="prose-p">
                <Code>{p.name}</Code>: {p.description}
              </p>
              {p.props.length > 0 && <PropsTable rows={rowsOf(p)} caption={`${p.name} props`} />}
            </div>
          ))}
        </div>
      }
    />
  );
}
