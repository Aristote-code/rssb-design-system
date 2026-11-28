import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { DependantsCard } from "./_examples/dependants-card";
import { Few } from "./_examples/few";
import { ClaimReviewers } from "./_examples/hero";
import { NamesPrinted } from "./_examples/no-tooltips";
import { Employers } from "./_examples/organisations";
import { Overflow } from "./_examples/overflow";
import { QueueTable } from "./_examples/queue-table";
import { CaseHeaderWithReviewers } from "./_examples/record-header";
import { EmployerAccount } from "./_examples/signatories";
import { GroupLG } from "./_examples/size-lg";
import { GroupMD } from "./_examples/size-md";
import { GroupSM } from "./_examples/size-sm";
import { GroupXS } from "./_examples/size-xs";
import { Kinyarwanda } from "./_examples/translated";

export const metadata: Metadata = { title: "Avatar group" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "avatar-group", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { AvatarGroup } from "@/components/ui/avatar-group";

export function Reviewers({ officers }: { officers: { name: string }[] }) {
  return <AvatarGroup label="Reviewers" people={officers} />;
}`;

export default function AvatarGroupPage() {
  const examples: ComponentExample[] = [
    {
      id: "size-xs",
      title: "Extra small",
      notes: ["size=\"xs\": 24 avatars overlapping 4, the count in label-xs. Inline in a table cell or a list row."],
      code: source("size-xs"),
      render: (
        <ExampleWidth id="size-xs">
          <GroupXS />
        </ExampleWidth>
      ),
    },
    {
      id: "size-sm",
      title: "Small",
      notes: ["The default: 32 avatars overlapping 8, the count in label-sm. A card, a queue row or a record header."],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm">
          <GroupSM />
        </ExampleWidth>
      ),
    },
    {
      id: "size-md",
      title: "Medium",
      notes: ["size=\"md\": 40 avatars overlapping 12, the count in caption-medium."],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md">
          <GroupMD />
        </ExampleWidth>
      ),
    },
    {
      id: "size-lg",
      title: "Large",
      notes: ["size=\"lg\": 48 avatars overlapping 12, the count in content-bold. The people of a record on its overview."],
      code: source("size-lg"),
      render: (
        <ExampleWidth id="size-lg">
          <GroupLG />
        </ExampleWidth>
      ),
    },
    {
      id: "overflow",
      title: "The count",
      notes: [
        <>
          <Code>max</Code> is how many places show, the count included: 4 (the default) shows three avatars and &quot;+N&quot; for the rest, on a bg-muted circle
          in text-secondary. Every avatar has a space-2 ring in the surface colour, so the overlap reads as a cut-out.
        </>,
        "Try it: hover or tab to the count to see the names it stands for.",
      ],
      a11y: 'The count reads "5 more"; its tooltip lists the five names.',
      code: source("overflow"),
      render: (
        <ExampleWidth id="overflow">
          <Overflow />
        </ExampleWidth>
      ),
    },
    {
      id: "few",
      title: "Fewer than max",
      notes: ["With max or fewer people, all of them show and there is no count."],
      code: source("few"),
      render: (
        <ExampleWidth id="few">
          <Few />
        </ExampleWidth>
      ),
    },
    {
      id: "organisations",
      title: "Organisations",
      notes: ["kind: \"organisation\" draws an employer, health facility or bank as a rounded square, as Avatar does."],
      code: source("organisations"),
      render: (
        <ExampleWidth id="organisations">
          <Employers />
        </ExampleWidth>
      ),
    },
    {
      id: "no-tooltips",
      title: "Names printed beside it",
      notes: [<>tooltips=&#123;false&#125; when the names are printed next to the group: the avatars are then not tab stops.</>],
      code: source("no-tooltips"),
      render: (
        <ExampleWidth id="no-tooltips" width="form">
          <NamesPrinted />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Translated words",
      notes: [<><Code>text.more</Code> gives the words read after the count, from the translation files: Kinyarwanda &quot;abandi 3&quot;.</>],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <Kinyarwanda />
        </ExampleWidth>
      ),
    },
    {
      id: "record-header",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Claims officer: who is on a case",
      notes: ["The officers reviewing a claim, beside the case's main action in its record header."],
      code: source("record-header"),
      render: (
        <ExampleWidth id="record-header" width="full">
          <CaseHeaderWithReviewers />
        </ExampleWidth>
      ),
    },
    {
      id: "queue-table",
      title: "Back office: officers per application",
      notes: ["An xs group in a table cell, named with the application, so each row's list is told apart."],
      code: source("queue-table"),
      render: (
        <ExampleWidth id="queue-table" width="full">
          <QueueTable />
        </ExampleWidth>
      ),
    },
    {
      id: "dependants-card",
      title: "Member: dependants",
      notes: ["The dependants on a member's medical insurance, with the way to manage them."],
      code: source("dependants-card"),
      render: (
        <ExampleWidth id="dependants-card" width="form">
          <DependantsCard />
        </ExampleWidth>
      ),
    },
    {
      id: "signatories",
      title: "Employer: account signatories",
      notes: ["The people who sign for an employer account, as one value of the account's details."],
      code: source("signatories"),
      render: (
        <ExampleWidth id="signatories" width="wide">
          <EmployerAccount />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="avatar-group"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <ClaimReviewers />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/reviewers.tsx",
        code: usageCode,
        intro: (
          <>
            Use an avatar group for the people or organisations on one thing, when the faces help and the names are one hover away: reviewers on a claim,
            dependants on a file. A list people manage, with facts and actions, is a List row card.
          </>
        ),
        guidance: [
          "Name the group with label: \"Reviewers\", \"Dependants\". In a table, add the row: \"Officers on PA260500021\".",
          "Put the person who matters most first (the assigned officer).",
          "Keep max at 4 or 5; the count's tooltip lists the rest.",
          "Turn tooltips off only when the names are printed beside the group.",
          "One size per screen region; xs in tables, sm on cards and headers.",
        ],
      }}
      examples={examples}
    />
  );
}
