import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { ContributionsCard } from "./_examples/contributions-card";
import { MaternityEligibility } from "./_examples/eligibility";
import { FindEmployer } from "./_examples/employer-lookup";
import { LoadingContributions } from "./_examples/hero";
import { SearchingMembers } from "./_examples/label-hidden";
import { LoadingInThreeLanguages } from "./_examples/long-labels";
import { ApproveOnYourPhone } from "./_examples/momo-confirmation";
import { PensionEstimate } from "./_examples/pension-estimate";
import { LoadingStatements } from "./_examples/reduced-motion";
import { StatementRow } from "./_examples/size-16";
import { CheckingEligibility } from "./_examples/size-20";
import { LoadingBeneficiaries } from "./_examples/size-24";
import { StatementsList } from "./_examples/statements-list";
import { ContributionsTiming } from "./_examples/timing";
import { LoadingPayments } from "./_examples/tone-brand";
import { CheckingNationalId } from "./_examples/tone-current";
import { WhichOneTable } from "./which-one-table";

export const metadata: Metadata = { title: "Spinner" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "spinner", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
}

const usageCode = `"use client";

import { Spinner, useLoadingDelay } from "@/components/ui/spinner";

export function Contributions({ isLoading, children }: { isLoading: boolean; children: React.ReactNode }) {
  // Nothing for the first second; once shown, the spinner stays at least half a second.
  const showSpinner = useLoadingDelay(isLoading);
  if (showSpinner) return <Spinner label="Loading contributions" />;
  if (isLoading) return null;
  return children;
}`;

/* The other exports of spinner.tsx. */
const PARTS: { name: string; kind: string; what: string }[] = [
  {
    name: "useLoadingDelay(loading, options?)",
    kind: "hook",
    what: "True while a region indicator should show: from LOADING_DELAY_MS after loading starts until loading ends and the indicator has been on screen LOADING_MIN_VISIBLE_MS. Options: delay, minVisible (milliseconds; leave them at the defaults). Used for Spinner and Skeleton; Button loading is immediate.",
  },
  { name: "LOADING_DELAY_MS", kind: "constant", what: "1000. A region indicator waits this long before it appears, so answers under a second show nothing." },
  { name: "LOADING_MIN_VISIBLE_MS", kind: "constant", what: "500. Once shown, a region indicator stays at least this long, so it never flickers." },
  { name: "SpinnerSize", kind: "type", what: "16 | 20 | 24: the icon boxes icon-16, icon-20 and icon-24." },
  { name: "SpinnerTone", kind: "type", what: '"brand" | "current".' },
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of spinner.tsx"
      columns={[
        { label: "Export", width: "30%" },
        { label: "Kind", width: "14%" },
        { label: "What it does", width: "56%" },
      ]}
      rows={PARTS.map((p) => ({
        key: p.name,
        cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
      }))}
    />
  );
}

export default function SpinnerPage() {
  const examples: ComponentExample[] = [
    {
      id: "which-one",
      title: "Which one to use",
      notes: [
        "Pick the indicator by what you know about the wait. A pressed button shows its own loading state. A region whose layout you know loads with Skeleton. A small module, or a layout you cannot predict, shows a Spinner with words. Work you can measure, or anything over about 10 seconds, shows a ProgressBar. A process that takes days is a status, not an animation.",
        "Waits under a second show nothing: region indicators appear after 1 second and stay at least half a second (useLoadingDelay).",
      ],
      code: source("which-one"),
      render: (
        <ExampleWidth id="which-one" width="full">
          <WhichOneTable />
        </ExampleWidth>
      ),
    },

    /* ---- Sizes ---- */
    {
      id: "size-16",
      title: "Size 16",
      notes: ["Beside caption text: a table row, a list item, a line under a field. The label is caption-medium, 8 from the spinner."],
      code: source("size-16"),
      render: (
        <ExampleWidth id="size-16" width="field">
          <StatementRow />
        </ExampleWidth>
      ),
    },
    {
      id: "size-20",
      title: "Size 20",
      notes: ["The default. Beside body text, in a form or a panel. The label is content-accent."],
      code: source("size-20"),
      render: (
        <ExampleWidth id="size-20">
          <CheckingEligibility />
        </ExampleWidth>
      ),
    },
    {
      id: "size-24",
      title: "Size 24",
      notes: ["On its own, centred in the region it stands for: the body of a card or a panel. The label stays beside it, at the body size."],
      code: source("size-24"),
      render: (
        <ExampleWidth id="size-24">
          <LoadingBeneficiaries />
        </ExampleWidth>
      ),
    },

    /* ---- Tones ---- */
    {
      id: "tone-brand",
      title: "Brand tone",
      notes: ["The default: an indigo arc (bg-progress) turning on a grey ring (bg-muted), the ProgressBar's colours, with the label in text-secondary."],
      code: source("tone-brand"),
      render: (
        <ExampleWidth id="tone-brand">
          <LoadingPayments />
        </ExampleWidth>
      ),
    },
    {
      id: "tone-current",
      title: "Current tone",
      notes: [
        "Arc, ring and label take the text colour around them, for a spinner inside coloured text, such as this information callout. The ring is the same colour at 30%, as in the Button's loading state.",
        "Inside a Button, use the Button's loading prop instead of a Spinner.",
      ],
      code: source("tone-current"),
      render: (
        <ExampleWidth id="tone-current" width="field">
          <CheckingNationalId />
        </ExampleWidth>
      ),
    },

    /* ---- Label ---- */
    {
      id: "label-hidden",
      title: "Label hidden",
      notes: [
        'Hide the words only when visible text right beside the spinner already says what is loading, as the search line here. showLabel={false} hides them on screen; they are still read ("Searching").',
      ],
      code: source("label-hidden"),
      render: (
        <ExampleWidth id="label-hidden">
          <SearchingMembers />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        "Labels come from the translation files and run up to half again as long in French and Kinyarwanda. On a phone the label wraps beside the spinner and is never cut.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels">
          <LoadingInThreeLanguages />
        </ExampleWidth>
      ),
    },

    /* ---- Behaviour ---- */
    {
      id: "timing",
      title: "Delay and minimum time",
      notes: [
        "Press Load in 0.4 seconds: the answer comes before the delay ends, so no spinner flashes. Press Load in 3 seconds: the spinner appears after 1 second and the result replaces it.",
        "useLoadingDelay(isLoading) gives the timing: nothing for LOADING_DELAY_MS (1000), then the spinner for at least LOADING_MIN_VISIBLE_MS (500), so it never flickers.",
      ],
      a11y: 'The spinner is a role="status" region: "Loading contributions" is read once when it appears.',
      code: source("timing"),
      render: (
        <ExampleWidth id="timing" width="form">
          <ContributionsTiming />
        </ExampleWidth>
      ),
    },
    {
      id: "reduced-motion",
      title: "Reduced motion",
      notes: [
        "With Reduce motion on in the system settings, the arc stops at a quarter turn (motion-safe:animate-spin). The words still say that something is loading.",
      ],
      code: source("reduced-motion"),
      render: (
        <ExampleWidth id="reduced-motion">
          <LoadingStatements />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "contributions-card",
      title: "Contributions card",
      notes: ["The card's title stays; a 24 spinner, centred, stands in for the list until it loads."],
      code: source("contributions-card"),
      render: (
        <ExampleWidth id="contributions-card" width="form">
          <ContributionsCard />
        </ExampleWidth>
      ),
    },
    {
      id: "eligibility",
      title: "Checking eligibility",
      notes: ["After a member picks a benefit, a short check runs. The spinner sits where the answer will appear and says what it is doing."],
      code: source("eligibility"),
      render: (
        <ExampleWidth id="eligibility">
          <MaternityEligibility />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-lookup",
      title: "Finding the employer",
      notes: ["Once the TIN is complete, a 16 spinner under the field says the employer is being looked up; the employer's name replaces it."],
      code: source("employer-lookup"),
      render: (
        <ExampleWidth id="employer-lookup" width="field">
          <FindEmployer />
        </ExampleWidth>
      ),
    },
    {
      id: "momo-confirmation",
      title: "Waiting for Mobile Money",
      notes: [
        "The wait depends on the member, so there is no progress to measure. The text says what to do, the spinner says what the service is waiting for, and the payment can be cancelled.",
      ],
      code: source("momo-confirmation"),
      render: (
        <ExampleWidth id="momo-confirmation" width="form">
          <ApproveOnYourPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "pension-estimate",
      title: "Pension estimate",
      notes: ["A figure whose size is unknown until it is calculated: the spinner takes its place between the caption and the note."],
      code: source("pension-estimate"),
      render: (
        <ExampleWidth id="pension-estimate" width="field">
          <PensionEstimate />
        </ExampleWidth>
      ),
    },
    {
      id: "statements-list",
      title: "Statements being prepared",
      notes: ["One row of a list is still being prepared: a 16 spinner takes the place of its Download statement button, so the row keeps its height."],
      code: source("statements-list"),
      render: (
        <ExampleWidth id="statements-list" width="form">
          <StatementsList />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="spinner"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <LoadingContributions />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/contributions/contributions.tsx",
        code: usageCode,
        intro: (
          <>
            A turning arc with words that say what is loading. It stands for a small module, or a layout you cannot predict, for a few seconds. Show it with{" "}
            <Code>useLoadingDelay</Code>, so quick answers never flash a spinner.
          </>
        ),
        guidance: [
          'Always say what is loading, as a verb and a noun: "Loading contributions", "Checking eligibility". Never "Loading…" alone, never "Please wait".',
          "Show a region's spinner through useLoadingDelay: nothing for the first second, then at least half a second on screen.",
          "Size follows the text beside it: 16 with caption text, 20 with body text (default), 24 on its own in a region.",
          "A pressed button shows its own loading state (Button loading), never a Spinner inside or beside it.",
          "A region whose layout you know loads with Skeleton; uploads and waits over about 10 seconds show a ProgressBar.",
          "One spinner per region. Never cover the page with a spinner: keep the title and what is already loaded.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
