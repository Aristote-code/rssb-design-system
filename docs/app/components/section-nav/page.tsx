import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { ApplicationCheck } from "./_examples/application-check";
import { CaseReview } from "./_examples/case-review";
import { FollowCurrent } from "./_examples/controlled";
import { WithCounts } from "./_examples/counts";
import { EmployerDeclarationReview } from "./_examples/declaration-review";
import { FacilityClaimRail } from "./_examples/facility-claim";
import { FillRail } from "./_examples/fill";
import { HorizontalRow } from "./_examples/horizontal";
import { WithIcons } from "./_examples/icons";
import { LineRail } from "./_examples/line";
import { PensionGuide } from "./_examples/policy-page";
import { TranslatedRails } from "./_examples/translated";

export const metadata: Metadata = { title: "Section nav" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "section-nav", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

function example(id: string, title: string, file: string, node: ReactNode, notes: string[], opts: { width?: ExampleWidthName; a11y?: string; section?: { id: string; title: string } } = {}): ComponentExample {
  return {
    id,
    title,
    notes,
    ...(opts.section ? { section: opts.section } : {}),
    ...(opts.a11y ? { a11y: opts.a11y } : {}),
    code: source(file),
    render: (
      <ExampleWidth id={id} width={opts.width ?? "fit"}>
        {node}
      </ExampleWidth>
    ),
  };
}

const usageCode = `import { SectionNav } from "@/components/ui/section-nav";

const SECTIONS = [
  { id: "summary", label: "Summary" },
  { id: "member", label: "Member" },
  { id: "medical", label: "Medical reports" },
  { id: "documents", label: "Documents" },
  { id: "decision", label: "Decision" },
];

export function CaseReviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-24 lg:grid-cols-[auto_1fr]">
      <SectionNav title="Case sections" items={SECTIONS} className="lg:sticky lg:top-24 lg:w-sidenav-width lg:self-start" />
      <div className="flex flex-col gap-32">{children}</div>
    </div>
  );
}`;

export default function SectionNavPage() {
  const examples: ComponentExample[] = [
    example("fill", "Fill", "fill", <FillRail />, [
      "The default look: rows 36 tall, 4 apart, the section in view on bg-primary-subtle with text-link. The rail for a case review.",
    ], { a11y: 'A nav landmark of links to #id. The section in view has aria-current="location". Tab moves through the links; Enter jumps and moves focus to the section.' }),
    example("icons", "With icons and a title", "icons", <WithIcons />, [
      "An icon per section helps on long rails. The current section's icon turns bold. title names the rail and the landmark.",
    ]),
    example("line", "Line", "line", <LineRail />, [
      'variant="line": links along a rule, the current one marked by a 2 wide bar in bg-primary. A quieter rail beside a long reading page, such as a public guide.',
    ]),
    example("counts", "With counts", "counts", <WithCounts />, [
      "A count after the label: how many items the section holds. countTone=\"error\" for problems to fix.",
    ]),
    example("horizontal", "Horizontal row", "horizontal", <HorizontalRow />, [
      'Below 1024 (layout="auto", the default) the rail becomes a row that scrolls sideways, the current section kept in view. layout="horizontal" shows the row at every width, as here.',
    ], { width: "form" }),

    example("scroll-spy", "Scroll-spy", "case-review", <CaseReview title="Injury claim sections" label="Injury claim details" />, [
      "Scroll the case: the section whose top has passed the offset is marked. Press a link: the case scrolls to the section, focus moves into it and the mark follows at once.",
      "scrollRoot is set because these sections scroll inside a panel; on a page that scrolls as a whole, leave it out and set offset to the height of the sticky header plus a little (96 by default).",
    ], { width: "wide", section: { id: "behaviour", title: "Behaviour" } }),
    example("controlled", "Controlled", "controlled", <FollowCurrent />, [
      "current and onCurrentChange: keep the section in your state, for a breadcrumb or a heading that follows the reader.",
    ]),
    example("translated", "Kinyarwanda and French", "translated", <TranslatedRails />, [
      "In the vertical rail long labels wrap; they are never cut. Labels are the sections' headings word for word.",
    ]),

    example("case-review", "Claims officer: case review", "case-review", <CaseReview title="Case OI-2026-0412" label="Case OI-2026-0412 details" />, [
      "The rail beside an occupational injury case: the officer moves between the member, the medical reports and the decision without losing their place.",
    ], { width: "wide", section: { id: "rssb-screens", title: "RSSB screens" } }),
    example("policy-page", "Public guide: old-age pension", "policy-page", <PensionGuide />, [
      "The line look at the end of a long public page.",
    ], { width: "wide" }),
    example("declaration-review", "Employer: declaration review", "declaration-review", <EmployerDeclarationReview />, [
      "In a card on a narrow screen: the row, with the issues to fix counted in red.",
    ], { width: "form" }),
    example("facility-claim", "Health facility: claim review", "facility-claim", <FacilityClaimRail />, [
      "The services billed and attachments counted on the rail.",
    ]),
    example("application-check", "Member: check your answers", "application-check", <ApplicationCheck />, [
      "Before submitting a pension application: the member jumps to the part they want to check.",
    ]),
  ];

  return (
    <ComponentDocPage
      id="section-nav"
      hero={{
        code: source("case-review"),
        render: (
          <ExampleWidth id="hero" width="wide">
            <CaseReview headingAs="h2" />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/[id]/case-review-layout.tsx",
        code: usageCode,
        intro: (
          <>
            <Code>SectionNav</Code> lists the sections of one long page and marks the one in view. Give every section an <Code>id</Code> and a heading, and pass them in page order.
          </>
        ),
        guidance: [
          "Use it on pages with three or more long sections that people move between: a case review, a long application check, a public guide.",
          "Labels are the sections' headings, word for word, sentence case.",
          "Keep the rail in view with lg:sticky; set offset to the height of the sticky headers above the sections plus a little.",
          "Use fill beside a case review and line beside a reading page; one look per product.",
          "Counts only where the number helps the decision (documents, issues to fix).",
          "Pages with one panel at a time use Tabs; moving between pages is the Side navigation.",
        ],
      }}
      examples={examples}
    />
  );
}
