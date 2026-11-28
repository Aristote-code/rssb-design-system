import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { YearGrid } from "./_examples/both";
import { FacilityResults } from "./_examples/facilities";
import { CaseNotes } from "./_examples/claim-notes";
import { ContentFits } from "./_examples/fits";
import { EmployeeList } from "./_examples/hero";
import { MonthsRow } from "./_examples/horizontal";
import { NoFade } from "./_examples/no-fade";
import { NotificationsList } from "./_examples/notifications";
import { PensionTerms } from "./_examples/terms";
import { TranslatedTerms } from "./_examples/translated";
import { VerticalScroll } from "./_examples/vertical";

export const metadata: Metadata = { title: "Scroll area" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "scroll-area", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
}

const usageCode = `import { ScrollArea } from "@/components/ui/scroll-area";

export function ClaimNotes({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea aria-label="Claim notes" className="max-h-menu-max-height">
      {children}
    </ScrollArea>
  );
}`;

export default function ScrollAreaPage() {
  const examples: ComponentExample[] = [
    {
      id: "vertical",
      title: "Vertical",
      notes: [
        <>The default. The height comes from <Code>className</Code> (here <Code>max-h-menu-max-height</Code>, 352). The thumb is border-strong on a clear track; the bottom fades while more text is hidden, the top once you scroll.</>,
      ],
      code: source("vertical"),
      render: (
        <ExampleWidth id="vertical" width="form">
          <VerticalScroll />
        </ExampleWidth>
      ),
    },
    {
      id: "horizontal",
      title: "Horizontal",
      notes: [
        <><Code>orientation=&quot;horizontal&quot;</Code>: a row wider than the box scrolls sideways, with the fade at the start and end.</>,
      ],
      code: source("horizontal"),
      render: (
        <ExampleWidth id="horizontal" width="form">
          <MonthsRow />
        </ExampleWidth>
      ),
    },
    {
      id: "both",
      title: "Both ways",
      notes: [
        <><Code>orientation=&quot;both&quot;</Code>: a grid wider and taller than the box. The fade is on the vertical edges only.</>,
      ],
      code: source("both"),
      render: (
        <ExampleWidth id="both" width="wide">
          <YearGrid />
        </ExampleWidth>
      ),
    },
    {
      id: "no-fade",
      title: "Without the fade",
      notes: [
        <><Code>fade=&#123;false&#125;</Code> for content that must read to the edge, and under a sticky footer.</>,
      ],
      code: source("no-fade"),
      render: (
        <ExampleWidth id="no-fade" width="form">
          <NoFade />
        </ExampleWidth>
      ),
    },
    {
      id: "fits",
      title: "When the content fits",
      notes: [
        "Nothing to scroll: no scrollbar, no fade, no Tab stop and no region.",
      ],
      code: source("fits"),
      render: (
        <ExampleWidth id="fits" width="form">
          <ContentFits />
        </ExampleWidth>
      ),
    },
    {
      id: "case-notes",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Claims officer: case notes",
      notes: [
        "The notes on a case scroll in the side panel beside the claim, newest first.",
      ],
      a11y: "While the list overflows, Tab reaches it and the arrow keys scroll it; it is read as the region named by its aria-label.",
      code: source("claim-notes"),
      render: (
        <ExampleWidth id="case-notes" width="form">
          <CaseNotes />
        </ExampleWidth>
      ),
    },
    {
      id: "terms",
      title: "Member: pension scheme terms",
      notes: [
        "The terms scroll in a bg-subtle box above the agreement, which stays in view.",
      ],
      code: source("terms"),
      render: (
        <ExampleWidth id="terms" width="form">
          <PensionTerms />
        </ExampleWidth>
      ),
    },
    {
      id: "notifications",
      title: "Member: notifications",
      notes: [
        "The list scrolls under its heading, which stays put.",
      ],
      code: source("notifications"),
      render: (
        <ExampleWidth id="notifications" width="form">
          <NotificationsList />
        </ExampleWidth>
      ),
    },
    {
      id: "facilities",
      title: "Member: facilities near you",
      notes: [
        "Results beside a map. Each row's link is a Tab stop of its own, in reading order.",
      ],
      code: source("facilities"),
      render: (
        <ExampleWidth id="facilities" width="form">
          <FacilityResults />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda terms",
      notes: [
        "Longer Kinyarwanda text in the same box; name the region in the page's language.",
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <TranslatedTerms />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="scroll-area"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <EmployeeList />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/claim-notes.tsx",
        code: usageCode,
        intro: "Use a ScrollArea where one part of the screen has a fixed height (or width) and its content is longer: a list in a card, terms above an agreement, a wide table on a phone. Name it with aria-label. The page itself never needs one.",
        guidance: [
          "Set the height (or width) with className: max-h-menu-max-height, or h-full in a flex column.",
          "Always an aria-label: the box becomes a Tab stop and a named region while its content overflows.",
          "Pad the content inside, not the scroll area.",
          "Never inside ModalBody or DrawerBody, which scroll on their own, and never a scroll area inside another on the same axis.",
          "Very long lists are paged (Pagination, Load more), not put in a tall box.",
        ],
      }}
      examples={examples}
    />
  );
}
