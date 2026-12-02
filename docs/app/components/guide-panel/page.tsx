import type { Metadata } from "next";
import { ComponentDocPage } from "@/components/docs/ComponentDocPage";
import { Code } from "@/components/docs/Typography";
import { PanelLongText, PanelSurfaces } from "../guide/_examples/panel";
import { OpenHelper } from "./_examples/open";

export const metadata: Metadata = { title: "Guide panel" };

const heroCode = `<Guide
  pathname={pathname}
  resolvePlan={planFor}
  understand={understand}
  suggestions={suggestions}
  panel={(slot) => <GuidePanel {...slot} flows={flows} updates={updates} search={search} />}
>
  {app}
</Guide>`;

const usageCode = `"use client";

import { usePathname, useRouter } from "next/navigation";
import { Guide } from "@/components/ui/guide";
import { GuidePanel, type GuideFlowItem, type GuideUpdate } from "@/components/ui/guide-panel";

const flows: GuideFlowItem[] = [
  { label: "Make a claim", hint: "From the menu to the claim form", plan: "new-claim" },
  { label: "Download a statement", hint: "Pick the months, then download", plan: "statement" },
];
const updates: GuideUpdate[] = [
  { id: "statements", date: "2026-11-30", title: "Statements by month", line: "Pick any months for your statement.", plan: "statement" },
];

export function AppGuide({ children, firstName }: { children: React.ReactNode; firstName?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <Guide
      pathname={pathname}
      resolvePlan={(key) => planFor(key, router.push)}
      suggestions={[{ label: "Make a claim", hint: "Start a new claim", plan: "new-claim" }]}
      panel={(slot) => <GuidePanel {...slot} name={firstName} flows={flows} updates={updates} />}
    >
      {children}
    </Guide>
  );
}`;

const rule = (title: string, doText: string, dont: string) => (
  <>
    <strong>{title}</strong> Do: {doText} Don&apos;t: {dont}
  </>
);

export default function GuidePanelPage() {
  return (
    <ComponentDocPage
      id="guide-panel"
      hero={{ code: heroCode, render: <OpenHelper /> }}
      usage={{
        path: "/app/app-guide.tsx",
        code: usageCode,
        intro: (
          <>
            Pass <Code>GuidePanel</Code> to the Guide&apos;s <Code>panel</Code> slot. The Guide opens and closes it and flies its one orb
            between the launcher, the panel&apos;s header and the page; you give the flows, the updates and the search. Every word comes
            from <Code>text</Code>.
          </>
        ),
        guidance: [
          rule("Start a goal, not a page.", "a suggestion, a flow, a search result or an update starts a goal and the orb goes with the person.", "a row that only opens a link."),
          rule("Only what works without a server.", "the suggestions, the site's search, the flows and what changed.", "a chat with a team or a ticket form the site cannot answer."),
          rule("Small while it helps.", "fold the panel the moment the orb leaps out; the bubble does the talking.", "keep the panel open beside a goal."),
          rule("One gradient, from the tokens.", "bg-gradient-guide behind the orb, melting into the panel.", "an image, noise, a glow or gradient text in the header."),
          rule("Plain greeting.", "“How can I help?”, or with the person's first name.", "an emoji, a wave or an exclamation."),
        ],
      }}
      examples={[
        {
          id: "surfaces",
          title: "Dark and light",
          notes: (
            <>
              The helper&apos;s dark surface (<Code>surface=&quot;inverse&quot;</Code>) is the default in both themes, so the helper never reads as
              part of the page; <Code>surface=&quot;raised&quot;</Code> draws it on the light surface.
            </>
          ),
          code: `<GuidePanel {...slot} surface="raised" />`,
          render: <PanelSurfaces />,
        },
        {
          id: "messages",
          title: "Messages",
          notes: "This visit's exchange with the helper, newest at the foot, with Show me where it offered one; the goal it is on, with Keep going and Stop. Nothing is stored after the visit.",
          code: `<GuidePanel {...slot} />`,
          render: <PanelSurfaces tab="messages" />,
        },
        {
          id: "help",
          title: "Help",
          notes: "The flows in plain words; each starts its goal. A flow that needs a thing first asks which on Home.",
          code: `<GuidePanel {...slot} flows={flows} noticesHref="/help/what-the-helper-notices" />`,
          render: <PanelSurfaces tab="help" />,
        },
        {
          id: "updates",
          title: "Updates",
          notes: "What changed, newest first. Each row starts a goal that shows the change. The dot shows until the person opens the tab (remembered on the device).",
          code: `<GuidePanel {...slot} updates={updates} />`,
          render: <PanelSurfaces tab="updates" />,
        },
        {
          id: "long-words",
          title: "Long words",
          notes: "French and Kinyarwanda run long: the greeting, the rows and the tab labels wrap; nothing is cut and nothing has a fixed width.",
          code: `<GuidePanel {...slot} name="Marie-Claire" text={{ greeting: "Comment puis-je vous aider ?", home: "Accueil" }} />`,
          render: <PanelLongText />,
        },
      ]}
    />
  );
}
