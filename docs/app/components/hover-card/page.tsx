import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { EmployerPreview } from "./_examples/employer";
import { HealthFacilityPreview } from "./_examples/health-facility";
import { ClaimsWithMemberPreview } from "./_examples/hero";
import { MemberInSentence } from "./_examples/member";
import { OpensAbove } from "./_examples/side-top";
import { AssignedOfficer } from "./_examples/staff";
import { SuspendedEmployer } from "./_examples/suspended";
import { TextOnly } from "./_examples/text-only";
import { TranslatedPreview } from "./_examples/translated";

export const metadata: Metadata = { title: "Hover card" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "hover-card", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";

export function MemberLink({ name, number, employer }: { name: string; number: string; employer: string }) {
  return (
    <HoverCard>
      <HoverCardTrigger>
        <Link href={\`/members/\${number}\`}>{name}</Link>
      </HoverCardTrigger>
      <HoverCardContent>
        <HoverCardHeader avatar={{ name }} title={name} description={\`RSSB \${number}\`} />
        <HoverCardDetails>
          <HoverCardDetail label="Employer">{employer}</HoverCardDetail>
        </HoverCardDetails>
      </HoverCardContent>
    </HoverCard>
  );
}`;

export default function HoverCardPage() {
  const examples: ComponentExample[] = [
    {
      id: "member",
      title: "Member",
      notes: ["A person: their Avatar, the name, the RSSB number under it and up to three facts. Rest the pointer on the name, or Tab to it."],
      code: source("member"),
      render: (
        <ExampleWidth id="member">
          <MemberInSentence />
        </ExampleWidth>
      ),
    },
    {
      id: "employer",
      title: "Employer with a status",
      notes: ["An organisation takes the square Avatar. A status Badge sits at the end of the header."],
      code: source("employer"),
      render: (
        <ExampleWidth id="employer">
          <EmployerPreview />
        </ExampleWidth>
      ),
    },
    {
      id: "suspended",
      title: "Suspended employer",
      notes: ["The Badge carries the status; the facts say why."],
      code: source("suspended"),
      render: (
        <ExampleWidth id="suspended">
          <SuspendedEmployer />
        </ExampleWidth>
      ),
    },
    {
      id: "health-facility",
      title: "Health facility",
      notes: ["No photo or logo: an icon in a FeaturedIcon."],
      code: source("health-facility"),
      render: (
        <ExampleWidth id="health-facility">
          <HealthFacilityPreview />
        </ExampleWidth>
      ),
    },
    {
      id: "staff",
      title: "Staff member",
      notes: ["The person a case is assigned to, with their role and how to reach them."],
      code: source("staff"),
      render: (
        <ExampleWidth id="staff">
          <AssignedOfficer />
        </ExampleWidth>
      ),
    },
    {
      id: "header-only",
      title: "Header only",
      notes: ["One line is enough when there is little to add."],
      code: source("text-only"),
      render: (
        <ExampleWidth id="header-only">
          <TextOnly />
        </ExampleWidth>
      ),
    },
    {
      id: "side-top",
      title: "Above the link",
      notes: ["side and align set where it opens; it flips when there is no room."],
      code: source("side-top"),
      render: (
        <ExampleWidth id="side-top">
          <OpensAbove />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda and French",
      notes: ["Long labels wrap: the value moves under its label."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <TranslatedPreview />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="hover-card"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="wide">
            <ClaimsWithMemberPreview />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/member-link.tsx",
        code: usageCode,
        intro: "Use a Hover card to preview a person or organisation behind a link, such as a member's name in a claims table, so staff can check who it is without leaving the list.",
        guidance: [
          "The trigger is a link to the full record, and everything in the card is also on that page: touch screens and screen readers never see the card.",
          "A header and up to three facts. Nothing to press: a task goes on the record's page, in a Popover or a Drawer.",
          "It opens after the pointer rests for half a second or when keyboard focus lands on the link, stays while the pointer is over it, and closes on Escape.",
          "A short label for an icon Button is a Tooltip.",
        ],
      }}
      examples={examples}
    />
  );
}
