import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { FirstAndLastPage } from "./_examples/bounds";
import { DependantsPagesAsButtons } from "./_examples/buttons";
import { CompactLayout } from "./_examples/compact";
import { EllipsisPositions } from "./_examples/ellipsis";
import { FewPages } from "./_examples/few-pages";
import { ClaimsPages } from "./_examples/hero";
import { StatementPagesAsLinks } from "./_examples/links";
import { EmployerMembers } from "./_examples/members-list";
import { RowsPerPage } from "./_examples/page-size";
import { TwoSiblings } from "./_examples/siblings";
import { PaginationSizes } from "./_examples/sizes";
import { PaymentsCard } from "./_examples/statement-card";
import { WithSummary } from "./_examples/summary";
import { PaginationTranslated } from "./_examples/translated";
import { LoadMore } from "./_examples/load-more";
import { LoadMoreStates } from "./_examples/load-more-states";
import { LoadMoreTranslated } from "./_examples/load-more-translated";
import { PaymentHistory } from "./_examples/payment-history";

export const metadata: Metadata = { title: "Pagination" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "pagination", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Pagination } from "@/components/ui/pagination";

export function ClaimsPages({ page, pageCount }: { page: number; pageCount: number }) {
  return <Pagination page={page} pageCount={pageCount} getHref={(p) => \`/claims?page=\${p}\`} label="Claims pages" />;
}`;

export default function PaginationPage() {
  const examples: ComponentExample[] = [
    {
      id: "links",
      title: "Pages as links",
      notes: [
        "getHref gives every page a real link, so the page is in the URL: it can be shared, bookmarked and reached with Back. Previous sits at the start, the numbers in the middle, Next at the end. The current page is bg-primary-subtle, text-link and caption-bold.",
      ],
      a11y: 'A nav named by label ("Claims pages") around a list. Each number is read as "Page 3"; the current one is not a link and carries aria-current="page".',
      code: source("links"),
      render: (
        <ExampleWidth id="links" width="wide">
          <StatementPagesAsLinks />
        </ExampleWidth>
      ),
    },
    {
      id: "buttons",
      title: "Pages as buttons",
      notes: ["A list that is not addressed by URL, such as a panel inside a form, passes onPageChange alone: the pages are buttons."],
      code: source("buttons"),
      render: (
        <ExampleWidth id="buttons" width="wide">
          <DependantsPagesAsButtons />
        </ExampleWidth>
      ),
    },
    {
      id: "few-pages",
      title: "Few pages",
      notes: ["Seven pages or fewer show every number, with no ellipsis."],
      code: source("few-pages"),
      render: (
        <ExampleWidth id="few-pages" width="wide">
          <FewPages />
        </ExampleWidth>
      ),
    },
    {
      id: "ellipsis",
      title: "Ellipsis",
      notes: [
        "With more pages, the first and last pages stay, with the current page and one page each side of it; an ellipsis marks each gap. The bar always holds seven slots, so it does not jump as the current page moves.",
      ],
      a11y: "The ellipsis is hidden from screen readers and not focusable.",
      code: source("ellipsis"),
      render: (
        <ExampleWidth id="ellipsis" width="wide">
          <EllipsisPositions />
        </ExampleWidth>
      ),
    },
    {
      id: "siblings",
      title: "More pages around the current one",
      notes: ['siblingCount={2} shows two pages each side of the current one: nine slots, for wide officer screens; below 640 it still turns compact. Keep the default of one everywhere else.'],
      code: source("siblings"),
      render: (
        <ExampleWidth id="siblings" width="wide">
          <TwoSiblings />
        </ExampleWidth>
      ),
    },
    {
      id: "bounds",
      title: "First and last page",
      notes: ["On the first page Previous is disabled; on the last page Next is. They keep their place so the numbers do not move."],
      a11y: "A disabled Previous or Next is not a link and is out of the tab order.",
      code: source("bounds"),
      render: (
        <ExampleWidth id="bounds" width="wide">
          <FirstAndLastPage />
        </ExampleWidth>
      ),
    },
    {
      id: "sizes",
      title: "Sizes",
      notes: ['size="md" (40, the default) and size="sm" (36), the same heights as the Buttons and fields of the toolbar above the list. Page items are square at that height and grow for two- and three-digit pages.'],
      code: source("sizes"),
      render: (
        <ExampleWidth id="sizes" width="wide">
          <PaginationSizes />
        </ExampleWidth>
      ),
    },
    {
      id: "compact",
      title: "Compact",
      notes: [
        'layout="compact": Previous, "Page 3 of 10" and Next. layout="auto" (the default) switches to it below 640; set it yourself for a card or a side panel. Previous and Next keep their words.',
      ],
      code: source("compact"),
      render: (
        <ExampleWidth id="compact" width="form">
          <CompactLayout />
        </ExampleWidth>
      ),
    },
    {
      id: "summary",
      title: "Summary",
      notes: ['PaginationSummary prints the rows on screen and the total: "1–10 of 248", in caption-regular text-secondary with tabular figures. It is announced politely when it changes.'],
      code: source("summary"),
      render: (
        <ExampleWidth id="summary" width="wide">
          <WithSummary />
        </ExampleWidth>
      ),
    },
    {
      id: "page-size",
      title: "Rows per page",
      notes: [
        'PaginationPageSize: "Rows per page" and an outline Button with the number, opening a menu of 10, 25 and 50. Changing it goes back to page 1. Use it in dense officer tables; member lists keep one page size.',
      ],
      a11y: 'The Button is named "Rows per page 25"; the menu items are menuitemradio with the chosen one checked.',
      code: source("page-size"),
      render: (
        <ExampleWidth id="page-size" width="wide">
          <RowsPerPage />
        </ExampleWidth>
      ),
    },
    {
      id: "load-more",
      title: "Load more",
      notes: [
        "PaginationLoadMore: \"Showing 20 of 248\" over a Load more Button outline, centred under the list. The next items are added under the ones on screen. Press it: the Button shows its spinner while the items load.",
        "Use it for feeds and phone lists read from the top (payments, notifications, an activity log). Tables of records people search and come back to keep the numbered pages.",
      ],
      a11y: "The count is announced politely when it changes. Focus stays on the Button while loading and after, so the next press is one key away.",
      code: source("load-more"),
      render: (
        <ExampleWidth id="load-more">
          <LoadMore />
        </ExampleWidth>
      ),
    },
    {
      id: "load-more-states",
      title: "Load more: loading and all shown",
      notes: ["While loading the Button is busy and ignores presses. Once every item is shown the Button goes and the line says \"Showing all 248\"."],
      code: source("load-more-states"),
      render: (
        <ExampleWidth id="load-more-states" width="wide">
          <LoadMoreStates />
        </ExampleWidth>
      ),
    },
    {
      id: "load-more-translated",
      title: "Load more in Kinyarwanda and French",
      notes: ["loadMore, shownOf and shownAll in text, from the translation files."],
      code: source("load-more-translated"),
      render: (
        <ExampleWidth id="load-more-translated" width="wide">
          <LoadMoreTranslated />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Words in French and Kinyarwanda",
      notes: [
        "Pass the translated words in text: Previous, Next, the page names, \"Page 3 of 10\", the summary and \"Rows per page\". Previous and Next have no fixed width, so longer words fit.",
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="wide">
          <PaginationTranslated />
        </ExampleWidth>
      ),
    },
    {
      id: "payments-card",
      title: "Pension payments in a card",
      notes: ['A pensioner\'s payments card on the dashboard: layout="compact" and size="sm" under three payments.'],
      code: source("statement-card"),
      render: (
        <ExampleWidth id="payments-card" width="form">
          <PaymentsCard />
        </ExampleWidth>
      ),
    },
    {
      id: "payment-history",
      title: "Member's contribution history",
      notes: ['In the member app: four months at a time, size="sm" in the card.'],
      code: source("payment-history"),
      render: (
        <ExampleWidth id="payment-history" width="form">
          <PaymentHistory />
        </ExampleWidth>
      ),
    },
    {
      id: "members",
      title: "Employer's members, focus after a page change",
      notes: ["After a page change focus moves to the list's heading, so keyboard and screen reader users start at the top of the new page; the summary announces the new rows."],
      code: source("members-list"),
      render: (
        <ExampleWidth id="members" width="wide">
          <EmployerMembers />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="pagination"
      hero={{ code: source("hero"), render: (
        <ExampleWidth id="hero" width="wide">
          <ClaimsPages />
        </ExampleWidth>
      ) }}
      usage={{
        path: "/app/claims/claims-pages.tsx",
        code: usageCode,
        intro: (
          <>
            Use pagination under a long list or table of records (claims, members, health facilities) to move between its pages. Put{" "}
            <Code>PaginationSummary</Code> and, for dense tables, <Code>PaginationPageSize</Code> beside it in the table&apos;s footer.
          </>
        ),
        guidance: [
          "Pages are links (getHref) so the page is in the URL; onPageChange buttons only for lists that are not addressed by URL.",
          'Name the nav for its list: label="Claims pages".',
          "Keep siblingCount at 1 (seven slots) except on wide officer screens.",
          "Match size to the controls around it: md by default, sm with sm toolbars.",
          "After a page change, move focus to the list's heading and let the summary announce the new rows.",
          'Words come from the translation files: "Previous" and "Next", never "Prev", "«" or arrows alone.',
          "A short list of three or four pages in a card uses layout=\"compact\".",
          "Feeds and phone lists read from the top use PaginationLoadMore; tables people search and return to keep page numbers.",
          "Statements and contribution histories move by period (month, year), not by page number.",
          "className is layout only (width, margin).",
        ],
      }}
      examples={examples}
    />
  );
}
