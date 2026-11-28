import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { BankAccountsPanel } from "./_examples/in-a-panel";
import { ClaimsQueue } from "./_examples/claims-queue";
import { ContributionFilters } from "./_examples/contributions-filters";
import { NoStatements } from "./_examples/custom-icon";
import { RecentPayments } from "./_examples/heading-level";
import { NoClaims } from "./_examples/hero";
import { ContributionHistoryFailed } from "./_examples/history-error";
import { StatementsFailedInFrench } from "./_examples/long-labels";
import { NoMatchingEmployees } from "./_examples/media-no-results";
import { FirstClaim } from "./_examples/media-slot";
import { MemberDashboard } from "./_examples/member-dashboard";
import { MobileMoneySettings } from "./_examples/mobile-money";
import { PaymentsDue } from "./_examples/payments-due";
import { MemberSearch } from "./_examples/search-no-results";
import { DependantsOnAPage } from "./_examples/size-md";
import { DependantsInACard } from "./_examples/size-sm";
import { NoPensionPayments } from "./_examples/title-and-description";
import { NoNotifications } from "./_examples/title-only";
import { ClaimsInThreeLanguages } from "./_examples/translated";
import { MembersRetry } from "./_examples/try-again";
import { NoEmployees } from "./_examples/two-actions";
import { NoDocuments } from "./_examples/variant-empty";
import { StatementsFailed } from "./_examples/variant-error";
import { NoMatchingMembers } from "./_examples/variant-no-results";

export const metadata: Metadata = { title: "Empty state" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "empty-state", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
}

const usageCode = `import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function ClaimsList({ claims }: { claims: Claim[] }) {
  if (claims.length === 0) {
    return (
      <EmptyState
        icon="receipt-text"
        title="No claims yet"
        description="When you claim a medical or pension benefit, it appears here with its status."
        actions={<Button leadingIcon="add">Start a claim</Button>}
      />
    );
  }
  return <ClaimsTable claims={claims} />;
}`;

export default function EmptyStatePage() {
  const examples: ComponentExample[] = [
    /* ---- Variants ---- */
    {
      id: "empty",
      title: "Empty",
      notes: [
        'variant="empty" (the default): nothing has been created or received yet. The title says what is not here, the description what will appear and how, and the one action starts it. The default icon is folder-open, bulk in indigo on a bg-primary-subtle circle.',
      ],
      code: source("variant-empty"),
      render: (
        <ExampleWidth id="empty" width="wide">
          <NoDocuments />
        </ExampleWidth>
      ),
    },
    {
      id: "no-results",
      title: "No results",
      notes: [
        'variant="no-results": a search or filter matched nothing. Name what was searched, say how to widen it, and offer Clear search (or Clear filters) as a secondary Button. The search field keeps the query above it. The default icon is search-normal, drawn linear: its two-tone drawing fills the lens into a disc.',
      ],
      code: source("variant-no-results"),
      render: (
        <ExampleWidth id="no-results" width="wide">
          <NoMatchingMembers />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: [
        'variant="error": the region could not load. Say what failed and what to do, then offer Try again as the primary Button and a route to people as a link: Contact RSSB support, a Button tertiary with asChild around an a. The icon is the status-error octagon in text-error on bg-error-subtle.',
        "The link comes first in the DOM, Try again last, so on a phone the actions stack with the primary at the bottom.",
      ],
      a11y: "The title says what happened; the red octagon is decorative. Try again shows loading while it retries and keeps focus.",
      code: source("variant-error"),
      render: (
        <ExampleWidth id="error" width="wide">
          <StatementsFailed />
        </ExampleWidth>
      ),
    },

    /* ---- Sizes and alignment ---- */
    {
      id: "size-md",
      title: "Medium",
      notes: [
        'size="md" (the default) on a page or a large panel: a 64 icon holder, the title in feature-bold, the description in content-regular, padding 64 (32 below the sm breakpoint), actions 32 below the text.',
        "Here the no-dependants illustration takes the holder's place from the sm breakpoint up; hover Add dependant to see it come alive.",
      ],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md" width="wide">
          <DependantsOnAPage />
        </ExampleWidth>
      ),
    },
    {
      id: "size-sm",
      title: "Small",
      notes: [
        'size="sm" in a table body and inside a card, a side panel or a menu: a 48 icon holder, the title in content-bold, the description in caption-regular, 32 above and below and no padding at the sides, actions 24 below the text. Inside a Card it sits under the CardHeader, centred like every empty state; the action is secondary: one primary Button per view.',
      ],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm" width="form">
          <DependantsInACard />
        </ExampleWidth>
      ),
    },
    {
      id: "in-a-panel",
      title: "In a card or side panel",
      notes: [
        'Inside a Card or a side panel the empty state is centred, like on a page and in a table: the illustration, the text and the actions in one centred column under the CardHeader.',
      ],
      code: source("in-a-panel"),
      render: (
        <ExampleWidth id="in-a-panel" width="form">
          <BankAccountsPanel />
        </ExampleWidth>
      ),
    },

    /* ---- Parts ---- */
    {
      id: "title-only",
      title: "Title only",
      notes: [
        "The smallest empty state: an icon and a title, when there is nothing to explain and nothing to do, such as a notifications menu with nothing new.",
      ],
      code: source("title-only"),
      render: (
        <ExampleWidth id="title-only" width="form">
          <NoNotifications />
        </ExampleWidth>
      ),
    },
    {
      id: "title-and-description",
      title: "Title and description",
      notes: [
        "No action when the person cannot change anything: the description says when the content will come. Never add a button only to fill the space.",
      ],
      code: source("title-and-description"),
      render: (
        <ExampleWidth id="title-and-description" width="wide">
          <NoPensionPayments />
        </ExampleWidth>
      ),
    },
    {
      id: "icon",
      title: "Icon for the content",
      notes: [
        "icon replaces the variant's default with an RSSB icon that names what is missing: document-text for statements, receipt-text for claims, people for employees. It is drawn at 24, bulk for empty and no-results.",
      ],
      code: source("custom-icon"),
      render: (
        <ExampleWidth id="icon" width="wide">
          <NoStatements />
        </ExampleWidth>
      ),
    },
    {
      id: "two-actions",
      title: "Two actions",
      notes: [
        "At most one primary and one secondary Button, side by side 8 apart, the secondary first. Two primaries or a row of equal buttons leave people unsure where to start.",
        "The illustration follows the primary, the last Button: hover Add employee and employee rows slide into the drawing.",
      ],
      code: source("two-actions"),
      render: (
        <ExampleWidth id="two-actions" width="wide">
          <NoEmployees />
        </ExampleWidth>
      ),
    },
    {
      id: "heading-level",
      title: "Heading level",
      notes: [
        'The title is a real heading, h2 by default. Set titleAs by the outline: here the section heading is an h2, so the empty state\'s title is an h3. Its size comes from size, not from the element.',
      ],
      a11y: "Screen reader users find the title in the list of headings, under its section.",
      code: source("heading-level"),
      render: (
        <ExampleWidth id="heading-level" width="wide">
          <RecentPayments />
        </ExampleWidth>
      ),
    },
    {
      id: "media",
      title: "Illustration",
      notes: [
        "Every empty state takes the drawing from the RSSB illustration set that fits its scenario, in media, in place of the icon holder, at both sizes and on every screen. Media is decorative and hidden from screen readers; the icon holder shows only when the set has no drawing.",
        "Hover or focus Start a claim: the illustration comes alive, the claim's receipt slot fills and the card rises. It follows the last action in actions, the main one; under reduced motion it changes at once, without moving.",
      ],
      code: source("media-slot"),
      render: (
        <ExampleWidth id="media" width="wide">
          <FirstClaim />
        </ExampleWidth>
      ),
    },
    {
      id: "media-no-results",
      title: "Illustration for no results",
      notes: [
        "A full-page search that found nothing can take the no-results illustration. Hover or focus Clear search: the query in the drawing clears and rows come back into the list.",
      ],
      code: source("media-no-results"),
      render: (
        <ExampleWidth id="media-no-results" width="wide">
          <NoMatchingEmployees />
        </ExampleWidth>
      ),
    },

    /* ---- Behaviour ---- */
    {
      id: "search",
      title: "No results as you search",
      notes: [
        'Type in the search: the list filters as you type, and when nothing matches the empty state takes the list\'s place under the search field, which keeps the query. Clear search empties the field and puts focus back in it. Try "Uwase" or a member ID.',
      ],
      a11y: 'A polite role="status" region says the count, or "No members match …", 300 ms after typing stops. Focus stays in the search field; it never moves to the empty state.',
      code: source("search-no-results"),
      render: (
        <ExampleWidth id="search" width="form">
          <MemberSearch />
        </ExampleWidth>
      ),
    },
    {
      id: "try-again",
      title: "Try again",
      notes: [
        "Press Try again: the Button shows loading while the request runs, then the list replaces the empty state. The heading and the card stay in place the whole time.",
      ],
      a11y: 'The status region says "Loading members", then "3 members loaded". As the Button leaves with the empty state, focus moves to the region\'s heading, never to the top of the page.',
      code: source("try-again"),
      render: (
        <ExampleWidth id="try-again" width="form">
          <MembersRetry />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Words in Kinyarwanda and French",
      notes: [
        "The empty state has no words of its own: the title, description and action labels come from the product's translation files. Set lang on the passage when it is not in the page's language.",
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="wide">
          <ClaimsInThreeLanguages />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels",
      notes: [
        "French and Kinyarwanda run up to half again as long as English. The title and description wrap inside the 400 measure, and the actions wrap onto a second line; below the sm breakpoint they stack full width in DOM order. Never shorten or truncate a label.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <StatementsFailedInFrench />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "contribution-filters",
      title: "Contribution payments with two filters",
      notes: [
        "An employer filters contribution payments by month and status and nothing matches. With two or three filters on, offer one outline Button per filter, so people widen the search one step at a time. Remove one and the payments that match come back.",
      ],
      code: source("contributions-filters"),
      render: (
        <ExampleWidth id="contribution-filters" width="wide">
          <ContributionFilters />
        </ExampleWidth>
      ),
    },
    {
      id: "member-dashboard",
      title: "Member dashboard cards",
      notes: [
        "Two cards on a member's dashboard, each with its own empty state at size sm, centred. Each card's action is secondary: the page keeps its one primary Button elsewhere.",
      ],
      code: source("member-dashboard"),
      render: (
        <ExampleWidth id="member-dashboard" width="wide">
          <MemberDashboard />
        </ExampleWidth>
      ),
    },
    {
      id: "claims-queue",
      title: "Officer claims queue",
      notes: [
        "A claims officer has reviewed every claim in the queue. Nothing to do, so no action: the description says where new claims come from.",
      ],
      code: source("claims-queue"),
      render: (
        <ExampleWidth id="claims-queue" width="wide">
          <ClaimsQueue />
        </ExampleWidth>
      ),
    },
    {
      id: "payments-due",
      title: "No payments due",
      notes: [
        "An employer's payments card when everything is paid. The description gives the last amount in RWF, the date and the next deadline; the only action is a link to the history.",
      ],
      code: source("payments-due"),
      render: (
        <ExampleWidth id="payments-due" width="form">
          <PaymentsDue />
        </ExampleWidth>
      ),
    },
    {
      id: "history-error",
      title: "Contribution history could not load",
      notes: [
        "A member's contribution history fails to load. The description reassures first (the contributions are safe), then says what to do; Try again is the primary Button and Contact RSSB support is the link to people.",
        "The could-not-load illustration shows the failure; hover Try again and its red mark turns into a green tick as the rows come back.",
      ],
      code: source("history-error"),
      render: (
        <ExampleWidth id="history-error" width="wide">
          <ContributionHistoryFailed />
        </ExampleWidth>
      ),
    },
    {
      id: "mobile-money",
      title: "Settings: mobile money numbers",
      notes: [
        "A settings section with no mobile money number yet. The section's heading and sentence stay; the empty state sits under them at size sm, centred, with Add number as a secondary Button.",
      ],
      code: source("mobile-money"),
      render: (
        <ExampleWidth id="mobile-money" width="form">
          <MobileMoneySettings />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="empty-state"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="wide">
            <NoClaims />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/claims-list.tsx",
        code: usageCode,
        intro: (
          <>
            Show an empty state in place of a list, a table body, a card&apos;s content or a panel when there is nothing to show yet, a search or filter
            found nothing, or the content could not load. It says what is (not) here and gives the next step. Pass the words and the{" "}
            <Code>Button</Code>s; the component lays them out.
          </>
        ),
        guidance: [
          "Pick the variant by what happened: empty (nothing yet), no-results (a search or filter), error (it could not load).",
          "Title: what is or is not here, in the person's words: \"No claims yet\", not \"No data\" or \"Oops\". Sentence case, no full stop.",
          "Description: one or two sentences on why and what happens next. For no-results, name the search or filters.",
          "At most one Button primary and one Button secondary, secondary first. A help route is a link (Button tertiary asChild), never a second main button. With two or three filters on, one outline \"Remove …\" Button per filter is allowed.",
          "Actions follow the controls around them: Button md on pages and member screens; sm only in a dense desktop table or panel used with a pointer.",
          "Always centred. Size md on a page; size sm in a table body and inside a card, a side panel or a menu.",
          "Pick an icon that names the content (receipt-text for claims, people for employees). Never an emoji or a stock picture; art only from the RSSB illustration set, in media.",
          "Keep the search field with its query, the filters, tabs and toolbar on screen above a no-results state.",
          "Show a Skeleton while loading. Never show an empty state before the data has arrived.",
          "In a table, keep the header and put the empty state in one row whose cell spans every column, at size sm.",
          "className is for layout only (margin, width, grid placement). Never colour, padding, gap or type.",
        ],
      }}
      examples={examples}
    />
  );
}
