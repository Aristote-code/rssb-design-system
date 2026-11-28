import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { ToastStack } from "./_examples/hero";
import { AllVariants } from "./_examples/static";
import { DraftSaved } from "./_examples/variant-info";
import { StatementDownloaded } from "./_examples/variant-success";
import { SavedWithWarning } from "./_examples/variant-warning";
import { UploadFailed } from "./_examples/variant-error";
import { ContactSaved } from "./_examples/with-description";
import { RemoveWithUndo } from "./_examples/with-action";
import { Stacking } from "./_examples/stacking";
import { LongToast } from "./_examples/duration";
import { FrenchToast } from "./_examples/translated";
import { CopyMemberNumber } from "./_examples/copy-member-number";
import { RetryDownload } from "./_examples/retry";
import { DeclarationSent } from "./_examples/employer-declaration";

export const metadata: Metadata = { title: "Toast" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "toast", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  { name: "ToastProvider", kind: "component", what: "Put once around the app. Props: duration (6000, info and success), max (3 at once), text (translated words). Draws the Notifications region and the two live regions." },
  { name: "useToast", kind: "hook", what: "Returns { toast, dismiss }. toast(options) shows one and returns its id; dismiss(id) closes it, dismiss() closes all." },
  { name: "ToastOptions", kind: "type", what: "variant, title (plain text), description, action { label, onClick }, duration (ms; Infinity stays), id (reuse to replace a toast)." },
  { name: "ToastVariant", kind: "type", what: '"info" | "success" | "warning" | "error".' },
  { name: "ToastText", kind: "type", what: "info, success, warning, error (hidden status words), dismiss (close button name), region (region name)." },
  { name: "defaultToastText", kind: "const", what: 'English defaults: "Information", "Success", "Warning", "Error", "Dismiss", "Notifications".' },
  { name: "toastIcons", kind: "const", what: "status-info, status-success, status-warning, status-error." },
  { name: "toastIconColours", kind: "const", what: "text-info, text-success, text-warning, text-error." },
];

const TIMING: { variant: string; time: string; announced: string }[] = [
  { variant: "info", time: "6 s (duration)", announced: 'role="status", polite' },
  { variant: "success", time: "6 s (duration)", announced: 'role="status", polite' },
  { variant: "warning", time: "10 s", announced: 'role="status", polite' },
  { variant: "with an action", time: "10 s", announced: "by its variant" },
  { variant: "error", time: "until dismissed", announced: 'role="alert", assertive' },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other exports of toast.tsx"
        columns={[
          { label: "Export", width: "24%" },
          { label: "Kind", width: "12%" },
          { label: "What it is", width: "64%" },
        ]}
        rows={PARTS.map((p) => ({
          key: p.name,
          cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
        }))}
      />
      <DocTable
        caption="How long a toast stays and how it is announced"
        columns={[
          { label: "Toast", width: "30%" },
          { label: "Stays", width: "30%" },
          { label: "Announced", width: "40%" },
        ]}
        rows={TIMING.map((t) => ({
          key: t.variant,
          cells: [<Chip key="v">{t.variant}</Chip>, <CellText key="t">{t.time}</CellText>, <CellText key="a">{t.announced}</CellText>],
        }))}
      />
    </>
  );
}

const usageCode = `// app/layout.tsx: once, around the app
import { ToastProvider } from "@/components/ui/toast";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

// app/settings/bank-details-form.tsx
"use client";
import { useToast } from "@/components/ui/toast";

export function useSaveBankDetails() {
  const { toast } = useToast();
  return async (details: FormData) => {
    await fetch("/api/bank-details", { method: "POST", body: details });
    toast({ variant: "success", title: "Bank details saved" });
  };
}`;

export default function ToastPage() {
  const examples: ComponentExample[] = [
    {
      id: "all-variants",
      title: "Variants",
      notes: ["Info (the default), success, warning and error. Every toast is the raised surface with an edge; the meaning is the status icon and the words, never the fill."],
      code: source("static"),
      render: (
        <ExampleWidth id="all-variants" width="form">
          <AllVariants />
        </ExampleWidth>
      ),
    },
    {
      id: "info",
      title: "Info",
      notes: ["Something happened that is worth knowing. Closes after 6 seconds."],
      code: source("variant-info"),
      render: (
        <ExampleWidth id="info">
          <DraftSaved />
        </ExampleWidth>
      ),
    },
    {
      id: "success",
      title: "Success",
      notes: ["The action worked. A title alone is often enough. Closes after 6 seconds."],
      code: source("variant-success"),
      render: (
        <ExampleWidth id="success">
          <StatementDownloaded />
        </ExampleWidth>
      ),
    },
    {
      id: "warning",
      title: "Warning",
      notes: ["It worked, with something to check. Stays 10 seconds."],
      code: source("variant-warning"),
      render: (
        <ExampleWidth id="warning">
          <SavedWithWarning />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error, also shown where it happened",
      notes: ["An error toast stays until it is dismissed and is announced at once (role=\"alert\"). It is never the only report: the same error is shown where it happened, here in an Alert under the button."],
      a11y: "Errors go to the assertive live region; info, success and warning to the polite one.",
      code: source("variant-error"),
      render: (
        <ExampleWidth id="error">
          <UploadFailed />
        </ExampleWidth>
      ),
    },
    {
      id: "with-description",
      title: "With a description",
      notes: ["One sentence under the title for the detail that matters."],
      code: source("with-description"),
      render: (
        <ExampleWidth id="with-description">
          <ContactSaved />
        </ExampleWidth>
      ),
    },
    {
      id: "with-action",
      title: "With an action",
      notes: ["One link Button, such as Undo. A toast with an action stays 10 seconds, and the toast closes after the action runs. The action must also be possible another way."],
      a11y: "F8 moves focus to the newest toast, so a keyboard user can reach Undo; Escape closes it and focus returns to where it was.",
      code: source("with-action"),
      render: (
        <ExampleWidth id="with-action" width="form">
          <RemoveWithUndo />
        </ExampleWidth>
      ),
    },
    {
      id: "stacking",
      title: "Stacking",
      notes: ["Toasts stack at the bottom right, newest last, three at most: a fourth closes the oldest that is not an error. On a phone they span the bottom of the screen."],
      code: source("stacking"),
      render: (
        <ExampleWidth id="stacking">
          <Stacking />
        </ExampleWidth>
      ),
    },
    {
      id: "duration",
      title: "Duration",
      notes: ["duration sets the time in milliseconds. Timers pause while the pointer is over the toasts, while focus is in them and while the tab is hidden."],
      code: source("duration"),
      render: (
        <ExampleWidth id="duration">
          <LongToast />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Long text in French",
      notes: ["Titles wrap; the toast never truncates. The hidden status word, the close button and the region name come from text on the provider."],
      a11y: "Set lang on the content when it differs from the page.",
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <FrenchToast />
        </ExampleWidth>
      ),
    },
    {
      id: "copy-member-number",
      title: "Copy a member number",
      notes: ["A small action with no page of its own is confirmed with a toast."],
      code: source("copy-member-number"),
      render: (
        <ExampleWidth id="copy-member-number">
          <CopyMemberNumber />
        </ExampleWidth>
      ),
    },
    {
      id: "retry",
      title: "Download failed, with Try again",
      notes: ["Calling toast() with the same id replaces the toast instead of adding one, so a retry turns the error into a success. The statement stays available in Statements."],
      code: source("retry"),
      render: (
        <ExampleWidth id="retry">
          <RetryDownload />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-declaration",
      title: "Declaration sent",
      notes: ["The reference goes in the description; the declaration page also shows it."],
      code: source("employer-declaration"),
      render: (
        <ExampleWidth id="employer-declaration">
          <DeclarationSent />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="toast"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <ToastStack />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/settings/bank-details-form.tsx",
        code: usageCode,
        intro: (
          <>
            A toast confirms what the person just did and goes away on its own. Put <Code>ToastProvider</Code> once around the app and call{" "}
            <Code>toast()</Code> from <Code>useToast</Code> after the action.
          </>
        ),
        guidance: [
          "Only for the result of something the person just did: saved, copied, downloaded, removed. Never news, promotions or a system notice (use an Alert banner).",
          "A title of a few words in the past tense (\"Statement downloaded\"), sentence case, no full stop; one optional sentence of description.",
          "Never the only report of an error: show the error where it happened (Alert, field error, Error summary) and let the toast point at it.",
          "At most one action, a short verb (Undo, Try again, View claim), and the same action must exist elsewhere.",
          "The end of a long task (a submitted claim, a payment) gets a confirmation page or a success Alert, not a toast.",
          "Leave the timing to the provider: 6 seconds, 10 with an action or a warning, errors until dismissed.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
