import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { Attachments } from "./_examples/attachments";
import { AuditTrail } from "./_examples/audit-trail";
import { Comments } from "./_examples/comments";
import { NoActivity } from "./_examples/empty";
import { PaymentFailed } from "./_examples/error-stage";
import { ClaimHistory } from "./_examples/hero";
import { PensionApplication } from "./_examples/pension-application";
import { PeopleEvents } from "./_examples/people";
import { MediumTimeline } from "./_examples/size-md";
import { SmallTimeline } from "./_examples/size-sm";
import { ClaimStages } from "./_examples/stages";
import { StatusChanges } from "./_examples/status-change";
import { SystemEvents } from "./_examples/system";
import { TranslatedStages } from "./_examples/translated";
import { UnreadFeed } from "./_examples/unread";

export const metadata: Metadata = { title: "Timeline" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "timeline", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
}

const usageCode = `import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function ClaimStages() {
  return (
    <Timeline aria-label="Stages of your claim">
      <TimelineItem status="complete" title="Claim sent" time="25 Nov" dateTime="2026-11-25" />
      <TimelineItem status="current" title="Medical review" />
      <TimelineItem status="upcoming" title="Payment" />
    </Timeline>
  );
}`;

export default function TimelinePage() {
  const examples: ComponentExample[] = [
    {
      id: "size-md",
      title: "Medium",
      notes: [
        "The default: 40 indicators (Avatar md, FeaturedIcon md), 12 to the text. The title in caption-bold with the time beside it in label-sm, what happened under it, space-24 to the next event and a 1px border-default line between.",
      ],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md">
          <MediumTimeline />
        </ExampleWidth>
      ),
    },
    {
      id: "size-sm",
      title: "Small",
      notes: [
        <><Code>size=&quot;sm&quot;</Code>: 32 indicators, for a Drawer, a side panel or a phone.</>,
      ],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm">
          <SmallTimeline />
        </ExampleWidth>
      ),
    },
    {
      id: "people",
      title: "A person did it",
      notes: [
        <><Code>avatar</Code> draws the person's Avatar; their name is the title.</>,
      ],
      code: source("people"),
      render: (
        <ExampleWidth id="people">
          <PeopleEvents />
        </ExampleWidth>
      ),
    },
    {
      id: "system",
      title: "The system did it",
      notes: [
        <><Code>icon</Code> and <Code>tone</Code> draw a light FeaturedIcon, for an event done by the system or an organisation.</>,
      ],
      code: source("system"),
      render: (
        <ExampleWidth id="system" width="form">
          <SystemEvents />
        </ExampleWidth>
      ),
    },
    {
      id: "stages",
      title: "Stages",
      notes: [
        <><Code>status</Code> draws a 24 mark: complete (status-success, the line after it border-primary), current (a ring round a dot) and upcoming (an empty ring, the title text-muted). Oldest first.</>,
      ],
      a11y: "Each mark is read in words: \"Completed\", \"In progress\", \"Not started\".",
      code: source("stages"),
      render: (
        <ExampleWidth id="stages" width="form">
          <ClaimStages />
        </ExampleWidth>
      ),
    },
    {
      id: "error-stage",
      title: "A stage that failed",
      notes: [
        <><Code>status=&quot;error&quot;</Code> draws status-error in text-error. Say what happened and what to do next.</>,
      ],
      code: source("error-stage"),
      render: (
        <ExampleWidth id="error-stage" width="form">
          <PaymentFailed />
        </ExampleWidth>
      ),
    },
    {
      id: "comments",
      title: "Comments",
      notes: [
        <><Code>TimelineComment</Code> holds what someone wrote, in a bg-subtle box under the event.</>,
      ],
      code: source("comments"),
      render: (
        <ExampleWidth id="comments" width="form">
          <Comments />
        </ExampleWidth>
      ),
    },
    {
      id: "attachments",
      title: "Attachments",
      notes: [
        "Files added in an event are DocumentItems under it, with their review status and Download.",
      ],
      code: source("attachments"),
      render: (
        <ExampleWidth id="attachments" width="form">
          <Attachments />
        </ExampleWidth>
      ),
    },
    {
      id: "status-change",
      title: "Status changes",
      notes: [
        "The old and the new status as Badges, in a sentence.",
      ],
      code: source("status-change"),
      render: (
        <ExampleWidth id="status-change">
          <StatusChanges />
        </ExampleWidth>
      ),
    },
    {
      id: "unread",
      title: "Unread",
      notes: [
        <><Code>unread</Code> adds an 8 bg-primary dot at the end of an event the person has not seen, read as &quot;Unread&quot;.</>,
      ],
      code: source("unread"),
      render: (
        <ExampleWidth id="unread" width="form">
          <UnreadFeed />
        </ExampleWidth>
      ),
    },
    {
      id: "pension-application",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Member: pension application",
      notes: [
        "Where an application stands, oldest first, with what each finished stage found.",
      ],
      code: source("pension-application"),
      render: (
        <ExampleWidth id="pension-application">
          <PensionApplication />
        </ExampleWidth>
      ),
    },
    {
      id: "audit-trail",
      title: "Employer: account activity",
      notes: [
        "The audit trail of an employer account in a card, sm. A long log people search or export is a Table.",
      ],
      code: source("audit-trail"),
      render: (
        <ExampleWidth id="audit-trail" width="form">
          <AuditTrail />
        </ExampleWidth>
      ),
    },
    {
      id: "empty",
      title: "No activity yet",
      notes: [
        "Before anything has happened, an EmptyState with an illustration takes the timeline's place.",
      ],
      code: source("empty"),
      render: (
        <ExampleWidth id="empty" width="form">
          <NoActivity />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda stages",
      notes: [
        <><Code>text</Code> gives the words read for the marks, from the translation files.</>,
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <TranslatedStages />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="timeline"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <ClaimHistory />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/claim-stages.tsx",
        code: usageCode,
        intro: "Use a Timeline to show what happened to a record and when: a claim's history, an account's audit trail, an activity feed, or the stages of a case. Each event says who or what, when, and what happened.",
        guidance: [
          "Newest first in a history or a feed; oldest first in a list of stages.",
          "An Avatar when a person did it, a FeaturedIcon when the system or an organisation did, a status mark for a stage. One indicator per event.",
          "The title is who or what; the sentence under it says what happened, with Badges for a status change, a TimelineComment for a note, DocumentItems for files.",
          "Always a time, with dateTime for the exact moment.",
          "A long log people search, sort or export is a Table; where someone is in a form they fill in is a Stepper.",
        ],
      }}
      examples={examples}
    />
  );
}
