import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Callout } from "@/components/docs/Callout";
import { ComponentPreview } from "@/components/docs/ComponentPreview";
import { CellText, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { SourceBlock } from "@/components/docs/SourceBlock";
import { Code } from "@/components/docs/Typography";
import { Icon, type IconName } from "@/registry/ui/icon";
import { IllustrationTile, type IllustrationId } from "./_gallery";
import { ClaimsFirstVisit } from "./_examples/in-empty-state";

export const metadata: Metadata = { title: "Illustration" };

/* The set: one entry per drawing in registry/illustrations, in the order of the gallery. */
const SET: { id: IllustrationId; name: string; title: string; use: string }[] = [
  { id: "no-claims", name: "NoClaimsIllustration", title: "No claims", use: "A member's claims before the first one." },
  { id: "no-contributions", name: "NoContributionsIllustration", title: "No contributions declared", use: "An employer's first salary declaration." },
  { id: "no-dependants", name: "NoDependantsIllustration", title: "No dependants", use: "A member who has not added a spouse or child." },
  { id: "no-documents", name: "NoDocumentsIllustration", title: "No documents", use: "Nothing uploaded for a claim or registration." },
  { id: "no-statements", name: "NoStatementsIllustration", title: "No statements", use: "The first yearly statement is not ready yet." },
  { id: "no-payments-due", name: "NoPaymentsDueIllustration", title: "No payments due", use: "Everything is paid: a success state." },
  { id: "no-results", name: "NoResultsIllustration", title: "No results", use: "A full-page search or filter matched nothing." },
  { id: "no-notifications", name: "NoNotificationsIllustration", title: "No notifications", use: "Nothing new to tell the person." },
  { id: "no-employees", name: "NoEmployeesIllustration", title: "No employees", use: "An employer's payroll before the first employee." },
  { id: "no-appointments", name: "NoAppointmentsIllustration", title: "No appointments", use: "No medical or office visit booked." },
  { id: "could-not-load", name: "CouldNotLoadIllustration", title: "Could not load", use: "A page whose content failed to load: an error state." },
  { id: "awaiting-review", name: "AwaitingReviewIllustration", title: "Awaiting review", use: "An application RSSB is still reviewing." },
  { id: "no-bank-account", name: "NoBankAccountIllustration", title: "No bank account", use: "No account yet for pension or benefit payments." },
  { id: "no-messages", name: "NoMessagesIllustration", title: "No messages", use: "No messages or notes in a case or conversation." },
  { id: "no-failed-messages", name: "NoFailedMessagesIllustration", title: "No failed messages", use: "Every text message was delivered: a success state." },
  { id: "message-not-found", name: "MessageNotFoundIllustration", title: "Message not found", use: "No text message has the reference asked for." },
  { id: "no-activity", name: "NoActivityIllustration", title: "No activity", use: "Nothing recorded yet in an audit log or an activity history." },
  { id: "no-vouchers", name: "NoVouchersIllustration", title: "No vouchers", use: "No medical vouchers issued to the member." },
  { id: "offline", name: "OfflineIllustration", title: "Offline", use: "The connection is lost; the page cannot refresh." },
  { id: "no-access", name: "NoAccessIllustration", title: "No access", use: "The account may not open this page: a 403 error page." },
  { id: "maintenance", name: "MaintenanceIllustration", title: "Maintenance", use: "The service is down for planned work: the maintenance page." },
];

const importCode = `import { NoClaimsIllustration } from "@/components/illustrations/no-claims";

// Decorative: pass it as an EmptyState's media. It sizes itself (160 by 120) and
// comes alive while the empty state's main action is hovered or focused.
<EmptyState media={<NoClaimsIllustration />} ... />`;

const inEmptyStateCode = readFileSync(path.join(process.cwd(), "app", "foundations", "illustration", "_examples", "in-empty-state.tsx"), "utf8")
  .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
  .trimEnd();

/* Empty states without art: an RSSB Icon at 24 in a soft circle, coloured by the state. */
const STAND_INS: { id: string; label: string; icon: IconName; circle: string }[] = [
  { id: "empty", label: "Empty: nothing here yet", icon: "folder-open", circle: "bg-primary-subtle text-icon-brand" },
  { id: "no-results", label: "No results for a search or filter", icon: "search-normal", circle: "bg-primary-subtle text-icon-brand" },
  { id: "error", label: "Error: the region failed to load", icon: "status-error", circle: "bg-error-subtle text-error" },
];

/* What every drawing in the set is made of, and what it never has. */
const RECIPE: { key: string; does: string; never: string }[] = [
  { key: "1", does: "A miniature of the RSSB screen it stands in for: a back card with a window bar and grey skeleton content", never: "Characters, scenes, objects or stock art" },
  { key: "2", does: "One card lifted in front, holding the thing the screen is about: a claim, a search field, a payment", never: "More than one lifted card, or text and numbers in the drawing" },
  { key: "3", does: "One accent in indigo, usually a dashed slot where the missing thing goes, or a status colour for success, pending and error", never: "Two accents, gradients, blur or colours outside the tokens" },
  { key: "4", does: "RSSB Icons at 16, the tokens' greys and borders, so light and dark both work", never: "Hand-drawn icons, images or an SVG of its own" },
  { key: "5", does: "One short story when the main action is hovered or focused: a tap fills the slot, the icon pops, rows slide in", never: "Motion at rest beyond a slow float and a blinking caret" },
];

export default function IllustrationPage() {
  return (
    <FoundationPage
      href="/foundations/illustration"
      title="Illustration"
      lead="RSSB illustrations are small pictures of RSSB screens, built from the system's own parts. They give a page-level empty state a face and come alive with its main action."
      families={[
        {
          id: "recipe",
          title: "Recipe",
          description: (
            <>
              Every illustration comes from the set below. Each one follows the same recipe, so the set reads as one family
              on every screen.
            </>
          ),
          content: (
            <DocTable
              caption="What an illustration has, and never has"
              columns={[
                { label: "Do", width: "55%" },
                { label: "Don't", width: "45%" },
              ]}
              rows={RECIPE.map((r) => ({
                key: r.key,
                cells: [<CellText key="d">{r.does}</CellText>, <CellText key="n">{r.never}</CellText>],
              }))}
            />
          ),
        },
        {
          id: "set",
          title: "The set",
          description: <>Sixteen drawings for RSSB&apos;s empty, success, pending and error moments. Point at one to see it come alive.</>,
          content: (
            <>
              <div className="grid grid-cols-1 gap-16 sm:grid-cols-2 lg:grid-cols-3">
                {SET.map((d) => (
                  <figure key={d.id} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-default bg-surface">
                    <IllustrationTile id={d.id} />
                    <figcaption className="flex flex-col gap-4 border-t border-default p-16">
                      <span className="text-content-bold text-primary">{d.title}</span>
                      <span className="text-caption-regular text-secondary">{d.use}</span>
                      <code className="font-mono text-caption-regular text-secondary">{d.name}</code>
                    </figcaption>
                  </figure>
                ))}
              </div>
              <SourceBlock path="/app/claims/page.tsx" code={importCode} />
            </>
          ),
        },
        {
          id: "in-empty-state",
          title: "In an empty state",
          description: (
            <>
              Pass the drawing as the EmptyState&apos;s <Code>media</Code>, at either size and on every screen. It takes the
              icon&apos;s place; an empty state keeps its icon only when the set has no drawing for it.
            </>
          ),
          content: (
            <ComponentPreview code={inEmptyStateCode} label="Illustration in an empty state">
              <ExampleWidth id="in-empty-state" width="wide">
                <ClaimsFirstVisit />
              </ExampleWidth>
            </ComponentPreview>
          ),
        },
        {
          id: "motion",
          title: "Motion",
          content: (
            <ul className="prose-ul">
              <li>
                The drawing follows the empty state&apos;s main action, the last Button in <Code>actions</Code>. While it is hovered
                or focused, the story plays: a tap point presses the slot, the slot fills and its icon pops, the card rises, rows
                slide in. On leave it settles back.
              </li>
              <li>
                Every step is one <Code>duration-fast</Code> (150 ms) on <Code>ease-standard</Code>; a whole story takes 600 to
                750 ms. At rest only the front card floats slowly and a caret blinks.
              </li>
              <li>
                With reduced motion nothing moves and nothing loops: the drawing still changes on hover and focus, at once.
              </li>
            </ul>
          ),
        },
        {
          id: "where",
          title: "Where illustrations go",
          description: <>Only where a person pauses, never where they work.</>,
          content: (
            <DocTable
              caption="Where illustrations are allowed"
              columns={[
                { label: "Allowed", width: "50%" },
                { label: "Never", width: "50%" },
              ]}
              rows={[
                {
                  key: "1",
                  cells: [
                    <CellText key="a">Every empty state, at md or sm, on a page, in a card or in a table body: nothing yet, no results, an error, a success or a wait</CellText>,
                    <CellText key="n">Inside table rows that have data, forms and dashboards outside an empty state</CellText>,
                  ],
                },
                {
                  key: "2",
                  cells: [
                    <CellText key="a">Onboarding steps</CellText>,
                    <CellText key="n">Forms, dialogs, menus and side navigation</CellText>,
                  ],
                },
                {
                  key: "3",
                  cells: [
                    <CellText key="a">Success pages at the end of a task (claim submitted)</CellText>,
                    <CellText key="n">Dashboards, officer tools and other dense screens; repeated cards</CellText>,
                  ],
                },
                {
                  key: "4",
                  cells: [
                    <CellText key="a">At most one per view</CellText>,
                    <CellText key="n">As the only way a message is given; behind text</CellText>,
                  ],
                },
              ]}
            />
          ),
        },
        {
          id: "format",
          title: "Format and accessibility",
          content: (
            <ul className="prose-ul">
              <li>
                A React component in <Code>registry/illustrations</Code>, built from its shared parts with RSSB preset classes
                and RSSB Icons. Copy the folder beside <Code>components/ui</Code>; it follows the light and dark themes on its own.
              </li>
              <li>
                Decorative: it is <Code>aria-hidden</Code> and the title and description carry the meaning. Never put
                information only in the picture.
              </li>
              <li>No words or numbers in the drawing: all text comes from the translation files and sits beside it.</li>
            </ul>
          ),
        },
        {
          id: "empty-state-icon",
          title: "Empty states without art",
          description: (
            <>
              At size sm, below the <Code>sm:</Code> breakpoint, and wherever no drawing fits, an empty state shows an RSSB Icon
              at 24 in a soft circle: <Code>bg-primary-subtle</Code> with an <Code>icon-brand</Code> icon for empty and
              no-results, <Code>bg-error-subtle</Code> with a <Code>text-error</Code> icon for an error.
            </>
          ),
          content: (
            <>
              <div className="mt-16 grid grid-cols-1 gap-16 md:grid-cols-3">
                {STAND_INS.map((s) => (
                  <figure key={s.id} className="flex flex-col items-center gap-12 rounded-lg border border-default bg-surface p-24 text-center">
                    <span aria-hidden="true" className={`flex size-empty-state-media items-center justify-center rounded-full ${s.circle}`}>
                      <Icon name={s.icon} size={24} variant={s.id === "error" ? "linear" : s.id === "no-results" ? "linear" : "bulk"} />
                    </span>
                    <figcaption className="text-caption-regular text-secondary">{s.label}</figcaption>
                  </figure>
                ))}
              </div>
              <Callout tone="note" title="A screen the set does not cover">
                Keep the icon and leave a <Code>RSSB-GAP: illustration</Code> marker; the drawing is added to the set, never
                drawn for one screen.
              </Callout>
            </>
          ),
        },
      ]}
    />
  );
}
