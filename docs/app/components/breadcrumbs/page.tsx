import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { ClaimAttachmentsPage } from "./_examples/claim-page";
import { CollapsedTrail } from "./_examples/collapsed";
import { CompactTrail } from "./_examples/compact";
import { DeclarationPage } from "./_examples/declaration-page";
import { EditEmployeePage } from "./_examples/employee-page";
import { ClaimAttachmentsTrail } from "./_examples/hero";
import { PublicPensionTrail } from "./_examples/home";
import { FiveLevelTrail } from "./_examples/max-items";
import { PensionApplicationPage } from "./_examples/pension-page";
import { RouterLinkTrail } from "./_examples/router-link";
import { SecuritySettingsPage } from "./_examples/settings-page";
import { EmployerStatementPage } from "./_examples/statement-page";
import { StatesTrail } from "./_examples/states";
import { EmployeeTrail } from "./_examples/three-levels";
import { TrailsInThreeLanguages } from "./_examples/translated";
import { DeclarationTrail } from "./_examples/two-levels";
import { WrappingTrail } from "./_examples/wrapping";
import { LongNameTrail } from "./_examples/long-name";
import { SectionAndSiblings } from "./_examples/section-siblings";

export const metadata: Metadata = { title: "Breadcrumbs" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "breadcrumbs", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

function example(id: string, title: string, file: string, node: ReactNode, notes: string[], opts: { width?: ExampleWidthName; a11y?: string } = {}): ComponentExample {
  return {
    id,
    title,
    notes,
    ...(opts.a11y ? { a11y: opts.a11y } : {}),
    code: source(file),
    render: (
      <ExampleWidth id={id} width={opts.width ?? "fit"}>
        {node}
      </ExampleWidth>
    ),
  };
}

/* BreadcrumbItem: its props come from the spec's "parts" (generated from breadcrumbs.tsx). */
type PartProp = { name: string; type: string; default: unknown; required: boolean; description: string };
type Part = { name: string; description: string; props: PartProp[] };
function OtherParts() {
  const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "breadcrumbs.spec.json"), "utf8")) as { parts: Part[] };
  return (
    <>
      {spec.parts.map((part) => (
        <div key={part.name}>
          <P>
            <Code>{part.name}</Code>, one level of the trail: a link to an ancestor page, or the current page as text. Other attributes go to its <Code>&lt;a&gt;</Code>.
          </P>
          <PropsTable
            caption={`${part.name} props`}
            rows={part.props.map((p) => ({
              prop: p.name,
              type: p.type.split(" | "),
              ...(p.default === null || p.default === undefined ? {} : { default: typeof p.default === "string" ? `"${p.default}"` : String(p.default) }),
              required: p.required,
              description: p.description,
            }))}
          />
        </div>
      ))}
    </>
  );
}

const usageCode = `import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";

export function ClaimHeader({ claim }: { claim: { id: string } }) {
  return (
    <header className="grid gap-8">
      <Breadcrumbs>
        <BreadcrumbItem href="/claims">Claims</BreadcrumbItem>
        <BreadcrumbItem href={\`/claims/\${claim.id}\`}>{claim.id}</BreadcrumbItem>
        <BreadcrumbItem>Attachments</BreadcrumbItem>
      </Breadcrumbs>
      <h1 className="text-feature-bold text-primary">Attachments</h1>
    </header>
  );
}`;

export default function BreadcrumbsPage() {
  const examples: ComponentExample[] = [
    /* ---- Structure ---- */
    example("two-levels", "Two levels", "two-levels", <DeclarationTrail />, [
      "The shortest trail: the section and the current page. Every ancestor is a link in text-secondary; the current page is plain text in text-primary, with aria-current=\"page\".",
    ]),
    example("three-levels", "Three levels", "three-levels", <EmployeeTrail />, [
      "Section, record, task. A record is named by what the person knows it as: the employee's name, a claim's reference number, never \"Details\".",
    ]),
    example("home", "Public pages start with Home", "home", <PublicPensionTrail />, [
      'Products with a side navigation start at the section ("Claims"): the navigation is already the way home. Public pages with no side navigation start with "Home", written as a word.',
    ]),
    example("hover-focus", "Hover and focus", "states", <StatesTrail />, [
      "Hover an ancestor: it turns text-primary and shows its underline. Tab to it: the focus ring. Each link's target is 28 tall, 4 above and below its 20 line, so the row itself stays 20.",
    ], { a11y: "Tab moves through the ancestor links in order; Enter follows. The current page is not focusable." }),

    /* ---- Long trails ---- */
    example("collapsed", "Collapsed trail", "collapsed", <CollapsedTrail />, [
      "More than three levels fold the middle into a more Button: the first level, more, then the parent and the current page. The Button opens a menu of the hidden levels, in order, each a link.",
    ], { a11y: 'The more Button is named by what it hides ("Show 3 more levels") and is a menu button: Enter, Space or ArrowDown open it, the arrows move, Escape closes it and returns focus.' }),
    example("max-items", "More levels before folding", "max-items", <FiveLevelTrail />, [
      "maxItems sets how many items show before the middle folds (3 by default, at least 3): the first and the last maxItems - 1 stay. Raise it where the levels are short and people move between them often, such as an officer's claim tools.",
    ]),
    example("wrapping", "Long titles wrap", "wrapping", <WrappingTrail />, [
      "Parents keep their whole names and, on a public page, a long trail wraps to a second line, 4 below the first. The current page is cut instead (see A long name is cut). Keep page titles short so the trail stays on one line.",
    ], { width: "fit" }),

    /* ---- Small screens ---- */
    example("section-siblings", "Section icon and the pages beside", "section-siblings", <SectionAndSiblings />, [
      "In the Top bar the first item carries its menu section's icon, the same as in the Side navigation, so the trail visibly starts from the menu.",
      "siblings adds a small chevron Button after an item: it opens a menu of the pages beside it, the current one marked, so a person moves sideways without the side menu. Off unless a product passes the list.",
    ]),
    example("long-name", "A long name is cut", "long-name", <LongNameTrail />, [
      "The current page is cut with an ellipsis past measure-narrow so the trail stays on one line; its whole name is still read out and shows in a tooltip on hover.",
    ]),
    example("compact", "Back link on phones", "compact", <CompactTrail />, [
      'Below 640 (1024 in the Top bar, collapseBelow="lg") the trail is one link to the parent: arrow-left and the parent\'s title, never "Back". It is the page\'s one way back, so the page shows no back link of its own. layout="compact" shows it at every width; this example forces it.',
      'layout="auto" (the default) switches by itself; layout="full" keeps the whole trail, wrapping, on every screen.',
    ]),

    /* ---- Content ---- */
    example("translated", "Kinyarwanda and French", "translated", <TrailsInThreeLanguages />, [
      "Titles come from the translation files and run longer in French. The landmark name (text.navigation) and the more Button's name (text.moreLevels) are translated too.",
    ], { width: "fit", a11y: "Set lang on the Breadcrumbs when its titles are in another language than the page." }),
    example("router-link", "With a router link", "router-link", <RouterLinkTrail />, [
      "asChild renders your router's link (next/link here) as the ancestor, with the breadcrumb's look. The child carries the href.",
    ]),

    /* ---- RSSB screens ---- */
    example("claim-page", "Claim attachments", "claim-page", <ClaimAttachmentsPage />, [
      "Directly above the page title, 8 above it. The current item matches the h1 word for word.",
    ], { width: "fit" }),
    example("employee-page", "Employer: edit an employee", "employee-page", <EditEmployeePage />, [
      "The employee is named as the employer knows them; the last level is the task.",
    ], { width: "fit" }),
    example("declaration-page", "Monthly declaration", "declaration-page", <DeclarationPage />, [
      "A year level groups the months, so the employer can go up to every declaration of 2026 in one click.",
    ], { width: "fit" }),
    example("statement-page", "Officer: employer statement", "statement-page", <EmployerStatementPage />, [
      "Five levels fold to four: the officer still sees where the trail starts and the level just above.",
    ], { width: "fit" }),
    example("pension-page", "Public pension page", "pension-page", <PensionApplicationPage />, [
      "On the public site there is no side navigation, so the trail starts with Home.",
    ], { width: "fit" }),
    example("settings-page", "Settings", "settings-page", <SecuritySettingsPage />, [
      "Two levels are enough for a settings page; the top-level Settings page itself has no breadcrumbs.",
    ], { width: "fit" }),
  ];

  return (
    <ComponentDocPage
      id="breadcrumbs"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <ClaimAttachmentsTrail />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/[id]/attachments/claim-header.tsx",
        code: usageCode,
        intro: (
          <>
            Breadcrumbs show where a page sits and lead back up. Put one <Code>Breadcrumbs</Code> directly above the page title, with a{" "}
            <Code>BreadcrumbItem</Code> per level; the last is the current page.
          </>
        ),
        guidance: [
          "Use breadcrumbs on pages two or more levels deep. Top-level pages have none: the side navigation already says where you are.",
          'Start at the section the side navigation names ("Claims"); start with "Home" only on public pages without a side navigation.',
          "Each label is the exact title of the page it links to, sentence case; the current item matches the h1. Name records by their reference or name, never \"Details\".",
          "The current page is the last item and is never a link.",
          "Place the trail directly above the page title, 8 above it, never inside a card.",
          "Breadcrumbs show where a page sits, not the steps of a process: steps through a form are a stepper.",
          "Keep the default layout: the full trail from 640 up (1024 in the Top bar), a back link to the parent below. Inside the App shell it is the page's one way back: never a back link on the page as well.",
        ],
      }}
      examples={examples}
      api={<OtherParts />}
    />
  );
}
