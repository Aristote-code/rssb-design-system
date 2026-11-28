import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { alertIcons, alertIconColours, type AlertVariant } from "@/registry/ui/alert";
import { AlertStatuses } from "./_examples/hero";
import { StatementsReady } from "./_examples/variant-info";
import { ClaimSubmitted } from "./_examples/variant-success";
import { ContributionDueSoon } from "./_examples/variant-warning";
import { PaymentFailed } from "./_examples/variant-error";
import { OfficeClosed } from "./_examples/message-only";
import { OverdueWithActions } from "./_examples/with-actions";
import { BankDetailsLink } from "./_examples/with-link";
import { DismissibleNotice } from "./_examples/dismissible";
import { MaintenanceBanner } from "./_examples/banner";
import { EmployerBanner } from "./_examples/banner-actions";
import { ServiceDownBanner } from "./_examples/banner-error";
import { AccountSuspendedBanner } from "./_examples/banner-suspended";
import { DeadlineBanner } from "./_examples/banner-deadline";
import { BannerInAppShell } from "./_examples/banner-in-shell";
import { TranslatedBanners } from "./_examples/banner-translated";
import { SaveResult } from "./_examples/live";
import { TranslatedAlerts } from "./_examples/translated";
import { ContributionsWithAlert } from "./_examples/contributions-overdue";
import { ClaimConfirmation } from "./_examples/claim-confirmation";
import { EmployerPending } from "./_examples/employer-pending";
import { PensionOnHold } from "./_examples/pension-on-hold";
import { SessionBanner } from "./_examples/session-banner";

export const metadata: Metadata = { title: "Alert" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "alert", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  { name: "AlertVariant", kind: "type", what: '"info" | "success" | "warning" | "error".' },
  { name: "AlertLayout", kind: "type", what: '"inline" | "banner".' },
  { name: "AlertText", kind: "type", what: "The words the alert reads or prints: info, success, warning, error (the hidden status word) and dismiss." },
  { name: "defaultAlertText", kind: "const", what: 'English defaults: "Information", "Success", "Warning", "Error", "Dismiss".' },
  { name: "alertIcons", kind: "const", what: "The status icon of each variant: status-info, status-success, status-warning, status-error." },
  { name: "alertIconColours", kind: "const", what: "The icon colour of each variant: text-info, text-success, text-warning, text-error." },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other exports of alert.tsx"
        columns={[
          { label: "Export", width: "26%" },
          { label: "Kind", width: "12%" },
          { label: "What it is", width: "62%" },
        ]}
        rows={PARTS.map((p) => ({
          key: p.name,
          cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
        }))}
      />
      <DocTable
        caption="Alert variants: icon and colours"
        columns={[
          { label: "Variant", width: "20%" },
          { label: "Icon", width: "30%" },
          { label: "Icon colour", width: "25%" },
          { label: "Fill", width: "25%" },
        ]}
        rows={(Object.keys(alertIcons) as AlertVariant[]).map((v) => ({
          key: v,
          cells: [<Chip key="v">{v}</Chip>, <Chip key="i">{alertIcons[v]}</Chip>, <Chip key="c">{alertIconColours[v]}</Chip>, <Chip key="f">{`bg-${v}-subtle`}</Chip>],
        }))}
      />
    </>
  );
}

const usageCode = `import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function OverdueNotice() {
  return (
    <Alert
      variant="error"
      title="October contribution overdue"
      actions={<Button variant="link" size="sm">Pay 45,000 RWF</Button>}
    >
      It was due on 15 November. A penalty of 1.5% is added each month.
    </Alert>
  );
}`;

export default function AlertPage() {
  const examples: ComponentExample[] = [
    {
      id: "info",
      title: "Info",
      notes: ["The default. Something worth knowing that needs no action now: new statements, office hours, how something is calculated."],
      code: source("variant-info"),
      render: (
        <ExampleWidth id="info" width="form">
          <StatementsReady />
        </ExampleWidth>
      ),
    },
    {
      id: "success",
      title: "Success",
      notes: ["Something finished, on the page the person lands on after doing it: a submitted claim, an approved registration. A small action that needs no page of its own is confirmed with a Toast."],
      code: source("variant-success"),
      render: (
        <ExampleWidth id="success" width="form">
          <ClaimSubmitted />
        </ExampleWidth>
      ),
    },
    {
      id: "warning",
      title: "Warning",
      notes: ["Something to act on soon, before it becomes a problem: a contribution due, a document about to expire, planned maintenance. The icon is the triangle."],
      code: source("variant-warning"),
      render: (
        <ExampleWidth id="warning" width="form">
          <ContributionDueSoon />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: ["Something failed or blocks the task. Say what happened and what to do; say when no money was taken. The icon is the octagon."],
      code: source("variant-error"),
      render: (
        <ExampleWidth id="error" width="form">
          <PaymentFailed />
        </ExampleWidth>
      ),
    },
    {
      id: "message-only",
      title: "Message only",
      notes: ["A one-sentence alert needs no title: the hidden status word is read before the message."],
      code: source("message-only"),
      render: (
        <ExampleWidth id="message-only" width="form">
          <OfficeClosed />
        </ExampleWidth>
      ),
    },
    {
      id: "with-actions",
      title: "With actions",
      notes: ["One or two link Buttons at size sm, 12 under the message, for the next step. The same actions exist elsewhere on the page."],
      code: source("with-actions"),
      render: (
        <ExampleWidth id="with-actions" width="form">
          <OverdueWithActions />
        </ExampleWidth>
      ),
    },
    {
      id: "with-link",
      title: "With a link in the message",
      notes: ["A link at the end of the message takes the person to the place to fix it. Its words say where it goes."],
      code: source("with-link"),
      render: (
        <ExampleWidth id="with-link" width="form">
          <BankDetailsLink />
        </ExampleWidth>
      ),
    },
    {
      id: "dismissible",
      title: "Dismissible",
      notes: ["onDismiss adds a close button at the end. Only for news the person can safely put away; a problem that still applies stays until it is fixed."],
      a11y: "The dismiss button is named \"Dismiss\". After it is pressed, focus moves to the next control on the page.",
      code: source("dismissible"),
      render: (
        <ExampleWidth id="dismissible" width="form">
          <DismissibleNotice />
        </ExampleWidth>
      ),
    },
    {
      id: "banner",
      title: "Banner",
      notes: ["layout=\"banner\" spans the page or the main area, at the very top, for something about the whole service or account. The title runs into the message on one line."],
      code: source("banner"),
      render: (
        <ExampleWidth id="banner" width="full">
          <MaintenanceBanner />
        </ExampleWidth>
      ),
    },
    {
      id: "banner-actions",
      title: "Banner with actions",
      notes: ["Actions in a banner are sm outline or secondary Buttons at the end of the row; on a phone they move under the text."],
      code: source("banner-actions"),
      render: (
        <ExampleWidth id="banner-actions" width="full">
          <EmployerBanner />
        </ExampleWidth>
      ),
    },
    {
      id: "banner-error",
      title: "Banner for an outage",
      notes: ["An outage that blocks a whole service is an error banner at the top of every page it affects, with what to do instead."],
      code: source("banner-error"),
      render: (
        <ExampleWidth id="banner-error" width="full">
          <ServiceDownBanner />
        </ExampleWidth>
      ),
    },
    {
      id: "banner-suspended",
      title: "Banner for a suspended account",
      notes: ["An account that is blocked gets an error banner on every page until it is fixed, with no dismiss button and the way out as actions."],
      code: source("banner-suspended"),
      render: (
        <ExampleWidth id="banner-suspended" width="full">
          <AccountSuspendedBanner />
        </ExampleWidth>
      ),
    },
    {
      id: "banner-deadline",
      title: "Dismissible deadline banner",
      notes: ["A reminder the person can put away: onDismiss adds the close button, and focus moves to the next control when it goes. Show it again when the deadline is close."],
      code: source("banner-deadline"),
      render: (
        <ExampleWidth id="banner-deadline" width="full">
          <DeadlineBanner />
        </ExampleWidth>
      ),
    },
    {
      id: "banner-in-shell",
      title: "Banner in the app shell",
      notes: ["A message about the whole service goes above the Top bar, across the full width of the app; one about the current page or account goes above the page heading."],
      code: source("banner-in-shell"),
      render: (
        <ExampleWidth id="banner-in-shell" width="wide">
          <BannerInAppShell />
        </ExampleWidth>
      ),
    },
    {
      id: "banner-translated",
      title: "Banner in Kinyarwanda and French",
      notes: ["Long titles wrap and the actions move under the text when there is no room on the row."],
      code: source("banner-translated"),
      render: (
        <ExampleWidth id="banner-translated" width="full">
          <TranslatedBanners />
        </ExampleWidth>
      ),
    },
    {
      id: "live",
      title: "Announced after an action",
      notes: ["live=\"polite\" gives the alert role=\"status\", so a result that appears after an action is read out. Keep the alert in the page and change its content; live=\"assertive\" (role=\"alert\") only for an error that blocks the task."],
      a11y: "An alert that is on the page when it loads has no role: it is read in reading order, not announced.",
      code: source("live"),
      render: (
        <ExampleWidth id="live">
          <SaveResult />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Long text in French and Kinyarwanda",
      notes: ["Titles and messages come from the translation files and can be much longer in French; they wrap. The hidden status word and the dismiss label are translated with text."],
      a11y: "Set lang on the alert when its words are in another language than the page.",
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <TranslatedAlerts />
        </ExampleWidth>
      ),
    },
    {
      id: "contributions-overdue",
      title: "Overdue contribution",
      notes: ["The alert sits above the list it is about and says what to do. The row itself still says Overdue."],
      code: source("contributions-overdue"),
      render: (
        <ExampleWidth id="contributions-overdue" width="form">
          <ContributionsWithAlert />
        </ExampleWidth>
      ),
    },
    {
      id: "claim-confirmation",
      title: "Claim confirmation",
      notes: ["After submitting a claim, the claim page opens with a success alert: the reference, where the copy went and when to expect an answer."],
      code: source("claim-confirmation"),
      render: (
        <ExampleWidth id="claim-confirmation" width="form">
          <ClaimConfirmation />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-pending",
      title: "Employer registration in review",
      notes: ["An info alert explains why something is not available yet and when it will be."],
      code: source("employer-pending"),
      render: (
        <ExampleWidth id="employer-pending" width="form">
          <EmployerPending />
        </ExampleWidth>
      ),
    },
    {
      id: "pension-on-hold",
      title: "Pension proof of life",
      notes: ["A warning with a date and the consequence, and two link actions."],
      code: source("pension-on-hold"),
      render: (
        <ExampleWidth id="pension-on-hold" width="form">
          <PensionOnHold />
        </ExampleWidth>
      ),
    },
    {
      id: "session-banner",
      title: "Session ending",
      notes: ["A banner across the top of the work area, above the page heading, with one action."],
      code: source("session-banner"),
      render: (
        <ExampleWidth id="session-banner" width="wide">
          <SessionBanner />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="alert"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <AlertStatuses />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/contributions/overdue-notice.tsx",
        code: usageCode,
        intro: (
          <>
            An alert stays on the page while its message applies. Choose the <Code>variant</Code> by meaning and the <Code>layout</Code> by scope: inline beside
            the content it is about, a banner for the whole service or account.
          </>
        ),
        guidance: [
          "Say what happened and what to do, in one or two sentences. A title is a short summary without a full stop; leave it out when one sentence says it all.",
          "Put an inline alert directly above the content it is about. One alert per subject: three alerts in a row are read as none.",
          "A banner goes at the very top of the page or work area, for the whole service or account: maintenance, an outage, a session about to end.",
          "Actions: at most two, link Buttons at sm inline, sm outline or secondary in a banner. They are never the only way to do the task.",
          "Dismiss only news that can be put away. A problem that still applies has no dismiss button and goes away when it is fixed.",
          "A result that appears after an action sets live=\"polite\"; live=\"assertive\" only for a blocking error. Errors in a submitted form go in the Error summary and next to their fields.",
          "A quick confirmation of a small action is a Toast, not an alert.",
          "Never restyle: className is for layout only.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
