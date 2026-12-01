import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { CoverEnding } from "./_examples/cover-ending";
import { JulieIneza } from "./_examples/hero";
import { EnFrancais } from "./_examples/translated";
import { WithPhoto } from "./_examples/with-photo";
import { VoluntarySaver } from "./_examples/two-facts";

export const metadata: Metadata = { title: "Member summary" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "member-summary", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
}

const usageCode = `import { MemberSummary } from "@/components/ui/member-summary";

export function HomeTop({ member }: { member: Member }) {
  return (
    <MemberSummary
      name={member.name}
      src={member.photo}
      status={{ label: member.coverLabel, tone: member.covered ? "success" : "warning" }}
      facts={[
        { label: "RSSB number", value: member.rssbNumber, copyable: true },
        { label: "National ID", value: member.nationalId, copyable: true, sensitive: true },
        { label: "Phone", value: member.phone, copyable: true, sensitive: true },
        { label: "Date of birth", value: member.dateOfBirth },
      ]}
    />
  );
}`;

export default function MemberSummaryPage() {
  const examples: ComponentExample[] = [
    {
      id: "with-photo",
      title: "With the member's photo",
      notes: [
        "The page's one gradient surface: a bg-gradient-brand block with no edge and radius-xl, every word in text-on-primary. The avatar (the photo, or the initials while it loads) and the name, the status under it in words with its dot, then up to four facts, label over value.",
        "The national ID and the phone are sensitive: masked to their last four characters until the person presses Show. The RSSB number, the national ID and the phone are copyable; the date of birth is not, nobody types it elsewhere.",
      ],
      a11y: 'The block is a region named by the person\'s name (an h2). A masked value is read as "Hidden, ends in 2104"; Show and Copy are named with the label ("Show National ID", "Copy National ID") and a copy is announced ("National ID copied").',
      code: source("with-photo"),
      render: (
        <ExampleWidth id="with-photo" width="full">
          <WithPhoto />
        </ExampleWidth>
      ),
    },
    {
      id: "cover-ending",
      title: "A status that needs attention",
      notes: ['warning for something the person must deal with soon ("Cover ends 30 Dec 2026"). The words say it; the dot backs them up. What to do about it goes in a card under the summary, not in the summary.'],
      code: source("cover-ending"),
      render: (
        <ExampleWidth id="cover-ending" width="full">
          <CoverEnding />
        </ExampleWidth>
      ),
    },
    {
      id: "two-facts",
      title: "Fewer facts",
      notes: ["Show only the facts the product's members need: two is fine. neutral is a plain fact about the person (Voluntary saver)."],
      code: source("two-facts"),
      render: (
        <ExampleWidth id="two-facts" width="full">
          <VoluntarySaver />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "In French",
      notes: ["The labels, the status and the values are your strings; Show, Hide, the masked value's words and the Copy words come from text. Set lang on the content."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="full">
          <EnFrancais />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="member-summary"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="full">
            <JulieIneza />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/home/page.tsx",
        code: usageCode,
        intro: "Put it at the top of a member's home, the first thing they see: who the system thinks they are and whether they are covered.",
        guidance: [
          "Member products only, once per page, at the top of the home page. It is the page's one gradient surface: nothing else on the page carries a gradient.",
          "Up to four facts, in the order people ask for them: RSSB number, national ID, phone, date of birth.",
          "copyable on a number the person types somewhere else; sensitive on the national ID and the phone.",
          "The status in words, a few of them, with the tone that fits: success when covered, warning when something ends soon, neutral for a plain fact.",
          "Staff looking at a member's record use the PageHeader record form, not this.",
        ],
      }}
      examples={examples}
    />
  );
}
