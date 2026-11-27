import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { WhichOneTable } from "../spinner/which-one-table";
import { ChartAndButton } from "./_examples/block";
import { TableCellLines } from "./_examples/caption-text";
import { AvatarSizes } from "./_examples/circle";
import { ClaimsListLoading } from "./_examples/claims-list";
import { ContributionSummaryLoading } from "./_examples/contribution-summary";
import { DashboardLoading } from "./_examples/dashboard-cards";
import { BeneficiaryLoading } from "./_examples/group";
import { MembersLoading } from "./_examples/hero";
import { EmployeesPage } from "./_examples/keep-chrome";
import { NoticeParagraph } from "./_examples/lines";
import { MemberProfileLoading } from "./_examples/profile-header";
import { StillLines } from "./_examples/reduced-motion";
import { StatementDetailLoading } from "./_examples/statement-detail";
import { NameLine } from "./_examples/text";
import { ClaimsTiming } from "./_examples/timing";
import { CardTitleLine } from "./_examples/title-text";

export const metadata: Metadata = { title: "Skeleton" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const COMPONENTS = path.join(process.cwd(), "app", "components");
function source(file: string, dir = "skeleton") {
  return readFileSync(path.join(COMPONENTS, dir, "_examples", `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
}

const usageCode = `"use client";

import { Skeleton, SkeletonGroup, useLoadingDelay } from "@/components/ui/skeleton";

export function ClaimsList({ isLoading, claims }: { isLoading: boolean; claims: { id: string; title: string; meta: string }[] }) {
  // Nothing for the first second; once shown, the skeleton stays at least half a second.
  const showSkeleton = useLoadingDelay(isLoading);
  return (
    <section aria-labelledby="claims-title" className="grid gap-16">
      <h2 id="claims-title" className="text-heading-4 text-primary">Your claims</h2>
      {showSkeleton ? (
        <SkeletonGroup label="Loading claims" className="grid gap-16">
          <Skeleton textStyle="content-regular" className="w-1/2" />
          <Skeleton textStyle="caption-regular" className="w-1/3" />
        </SkeletonGroup>
      ) : isLoading ? null : (
        <ul className="grid gap-16">
          {claims.map((c) => (
            <li key={c.id} className="grid">
              <span className="text-content-regular text-primary">{c.title}</span>
              <span className="text-caption-regular text-secondary">{c.meta}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}`;

/* The other exports of skeleton.tsx. */
const PARTS: { name: string; kind: string; what: string }[] = [
  {
    name: "SkeletonGroup",
    kind: "component",
    what: 'The skeleton of one region: lays out its shapes (className: grid, flex, gap), is marked aria-busy="true", and reads its label once from a visually hidden role="status" ("Loading claims"). Props: label (required), plus div attributes.',
  },
  { name: "useLoadingDelay(loading, options?)", kind: "hook", what: "From spinner.tsx: true while the skeleton should show, from 1 second after loading starts until loading ends and it has been on screen half a second." },
  { name: "LOADING_DELAY_MS, LOADING_MIN_VISIBLE_MS", kind: "constant", what: "From spinner.tsx: 1000 and 500." },
  { name: "SkeletonShape", kind: "type", what: '"text" | "block" | "circle".' },
  { name: "SkeletonTextStyle", kind: "type", what: '"caption-regular" | "content-regular" | "feature-bold".' },
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of skeleton.tsx"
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

export default function SkeletonPage() {
  const examples: ComponentExample[] = [
    {
      id: "which-one",
      title: "Which one to use",
      notes: [
        "A Skeleton is for a region whose layout you know: a list, a card, a table, a page body. A pressed button shows its own loading state; a small module or a layout you cannot predict shows a Spinner with words; uploads and long work show a ProgressBar.",
      ],
      code: source("which-one", "spinner"),
      render: (
        <ExampleWidth id="which-one" width="full">
          <WhichOneTable />
        </ExampleWidth>
      ),
    },

    /* ---- Shapes ---- */
    {
      id: "text",
      title: "Text",
      notes: [
        "The default shape: one line of body text (content-regular, a 24 line with a 16 bar, radius-sm). It fills its container; className sets a narrower width (w-1/2), as long as the text it stands for usually is.",
      ],
      code: source("text"),
      render: (
        <ExampleWidth id="text" width="field">
          <NameLine />
        </ExampleWidth>
      ),
    },
    {
      id: "lines",
      title: "Several lines",
      notes: ["lines draws a paragraph: the lines sit at the text's line height, 8 apart, and the last one is 60% wide, as a paragraph ends."],
      code: source("lines"),
      render: (
        <ExampleWidth id="lines" width="field">
          <NoticeParagraph />
        </ExampleWidth>
      ),
    },
    {
      id: "caption-text",
      title: "Caption text",
      notes: ['textStyle="caption-regular" for table cells, secondary lines and meta: a 20 line with a 12 bar.'],
      code: source("caption-text"),
      render: (
        <ExampleWidth id="caption-text" width="field">
          <TableCellLines />
        </ExampleWidth>
      ),
    },
    {
      id: "title-text",
      title: "Title text",
      notes: ['textStyle="feature-bold" for card titles and large amounts: a 32 line with a 24 bar.'],
      code: source("title-text"),
      render: (
        <ExampleWidth id="title-text" width="field">
          <CardTitleLine />
        </ExampleWidth>
      ),
    },
    {
      id: "block",
      title: "Block",
      notes: [
        'A box with radius-md: a chart, an image, a button or a field. Give it the size of what it stands for in className: h-control-md-height for a md button or field, aspect-video for a chart.',
      ],
      code: source("block"),
      render: (
        <ExampleWidth id="block" width="form">
          <ChartAndButton />
        </ExampleWidth>
      ),
    },
    {
      id: "circle",
      title: "Circle",
      notes: ["An avatar. Use the size class of the Avatar it stands for: size-avatar-32, size-avatar-40, size-avatar-64."],
      code: source("circle"),
      render: (
        <ExampleWidth id="circle">
          <AvatarSizes />
        </ExampleWidth>
      ),
    },

    /* ---- Region ---- */
    {
      id: "group",
      title: "Skeleton group",
      notes: [
        "Wrap the shapes of one region in a SkeletonGroup. It lays them out (className), and its label says what is loading. Every shape is hidden from screen readers.",
      ],
      a11y: 'The group is aria-busy="true" and reads "Loading beneficiaries" once, from a visually hidden role="status"; the grey shapes are never read.',
      code: source("group"),
      render: (
        <ExampleWidth id="group" width="field">
          <BeneficiaryLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "keep-chrome",
      title: "Keep the page around it",
      notes: [
        "Only the data is a skeleton. The page title, the main action and the filter render for real, so people can start using them and keep their place.",
      ],
      code: source("keep-chrome"),
      render: (
        <ExampleWidth id="keep-chrome" width="form">
          <EmployeesPage />
        </ExampleWidth>
      ),
    },
    {
      id: "timing",
      title: "Delay and minimum time",
      notes: [
        "Press Reload in 0.4 seconds: the claims come back before the delay ends, so no skeleton flashes. Press Reload in 3 seconds: the list clears, the skeleton appears after 1 second, and the claims replace it.",
        "useLoadingDelay(isLoading) gives the timing: nothing for LOADING_DELAY_MS (1000), then the skeleton for at least LOADING_MIN_VISIBLE_MS (500).",
      ],
      code: source("timing"),
      render: (
        <ExampleWidth id="timing" width="form">
          <ClaimsTiming />
        </ExampleWidth>
      ),
    },
    {
      id: "reduced-motion",
      title: "Reduced motion",
      notes: ["The shapes pulse gently only when motion is allowed (motion-safe:animate-pulse). With Reduce motion on in the system settings, they stay still."],
      code: source("reduced-motion"),
      render: (
        <ExampleWidth id="reduced-motion" width="field">
          <StillLines />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "members-list",
      title: "Members list",
      notes: ["A circle and two lines per row, as each member will show: the name in body text, the member ID in caption text."],
      code: source("hero"),
      render: (
        <ExampleWidth id="members-list" width="form">
          <MembersLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "claims-list",
      title: "Claims list",
      notes: ["The list's edge and dividers are real; each row has the claim, its reference and its amount at the end."],
      code: source("claims-list"),
      render: (
        <ExampleWidth id="claims-list" width="form">
          <ClaimsListLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "contribution-summary",
      title: "Contribution summary",
      notes: ["The card and its caption are real. A feature-bold line stands for the amount in RWF, a caption line for the date of the last payment, and a block for the Pay contribution button."],
      code: source("contribution-summary"),
      render: (
        <ExampleWidth id="contribution-summary" width="field">
          <ContributionSummaryLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "profile-header",
      title: "Member profile",
      notes: ["A 64 circle for the photo or initials, a title line for the name and a caption line for the member ID."],
      code: source("profile-header"),
      render: (
        <ExampleWidth id="profile-header" width="form">
          <MemberProfileLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "dashboard-cards",
      title: "Benefits dashboard",
      notes: ["Three cards with their real titles; only the figures are skeletons. One SkeletonGroup covers the three, so the status is read once."],
      code: source("dashboard-cards"),
      render: (
        <ExampleWidth id="dashboard-cards" width="wide">
          <DashboardLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "statement-detail",
      title: "Statement detail",
      notes: ["The statement's title is real. A paragraph for the summary, then label and amount pairs for the contribution lines."],
      code: source("statement-detail"),
      render: (
        <ExampleWidth id="statement-detail" width="form">
          <StatementDetailLoading />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="skeleton"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <MembersLoading />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/claims-list.tsx",
        code: usageCode,
        intro: (
          <>
            Grey shapes in the layout of the content that is loading, so the page keeps its shape and the content drops into place. Show them with{" "}
            <Code>useLoadingDelay</Code>, inside a <Code>SkeletonGroup</Code> that says what is loading.
          </>
        ),
        guidance: [
          "Mirror the real layout: the same rows, columns, gaps and sizes as the content. A text line takes the textStyle of the text it stands for; a block or circle the size class of what it stands for.",
          "Only the data is a skeleton: the page title, tabs, filters, toolbar and buttons render for real.",
          'Wrap each region in SkeletonGroup with a label that says what is loading: "Loading claims".',
          "Show it through useLoadingDelay: nothing for the first second, then at least half a second on screen.",
          "Never for uploads or downloads (ProgressBar), and never an empty state before loading has finished.",
          "Neutral grey only (bg-muted): never a brand tint, which reads as content or selection.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
