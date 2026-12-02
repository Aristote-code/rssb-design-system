import type { Metadata } from "next";
import { ComponentDocPage } from "@/components/docs/ComponentDocPage";
import { Code } from "@/components/docs/Typography";
import { BubbleSurfaces } from "./_examples/bubbles";
import { Correction } from "./_examples/correction";
import { OrbStates } from "./_examples/orb-states";
import { PanelSurfaces } from "./_examples/panel";
import { ShowMe } from "./_examples/show-me";

export const metadata: Metadata = { title: "Guide" };

const heroCode = `"use client";

import { Button } from "@/components/ui/button";
import { useGuide } from "@/components/ui/guide";

export function ShowMe() {
  const guide = useGuide();
  return (
    <Button variant="outline" onClick={() => guide?.ask("I need to install checkboxes")}>
      Ask for checkboxes
    </Button>
  );
}`;

const usageCode = `"use client";

import { usePathname, useRouter } from "next/navigation";
import { Guide, type GuidePlan } from "@/components/ui/guide";

/** One goal: the Claims item in the side menu, then the New claim button on that page. */
function planFor(key: string, push: (href: string) => void): GuidePlan | null {
  if (key !== "new-claim") return null;
  return {
    key,
    goal: key,
    name: "New claim",
    steps: [
      {
        id: "menu",
        target: 'nav a[href="/claims"]',
        say: "Claims is right here: give it a click.",
        waitFor: "click",
        takeMeThere: { run: () => push("/claims") },
      },
      { id: "new", target: '[data-guide="new-claim"]', say: "Start your claim here.", waitFor: "click", path: "/claims" },
    ],
  };
}

export function AppGuide({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <Guide
      pathname={pathname}
      resolvePlan={(key) => planFor(key, router.push)}
      suggestions={[{ label: "Make a claim", plan: "new-claim" }]}
    >
      {children}
    </Guide>
  );
}`;

const planCode = `const plan: GuidePlan = {
  key: "statement",
  name: "your statement",
  steps: [
    { id: "menu", target: 'nav a[href="/statements"]', say: "Statements is right here: give it a click.", waitFor: "click" },
    { id: "period", target: "#period", say: "Pick the months you need.", waitFor: "click", path: "/statements" },
    { id: "download", target: '[data-guide="download"]', say: "Download it here.", waitFor: "visible", path: "/statements" },
  ],
};`;

const rule = (title: string, doText: string, dont: string) => (
  <>
    <strong>{title}</strong> Do: {doText} Don&apos;t: {dont}
  </>
);

export default function GuidePage() {
  return (
    <ComponentDocPage
      id="guide"
      hero={{
        code: heroCode,
        render: (
          <div className="flex flex-col items-center gap-24">
            <OrbStates />
            <ShowMe />
          </div>
        ),
      }}
      usage={{
        path: "/app/app-guide.tsx",
        code: usageCode,
        intro: (
          <>
            Put one <Code>Guide</Code> at the app&apos;s root so a plan survives page changes. Give it the path, the goals by key and the three
            most useful things on each page, and its home: the <Code>panel</Code> slot with a <Code>GuidePanel</Code>. The orb rests on the
            launcher in the bottom end corner and opens only when the person asks; when they ask, it leaps out of the panel and stays
            with them until the goal is reached or they say stop. Without a panel the orb rests in the corner with a small ask box.
          </>
        ),
        guidance: [
          rule("A goal, not a tour.", "say what to do now: “Statements is right here: give it a click.”", "“Step 2 of 3”, a Next button or a paragraph."),
          rule("One target at a time.", "light the edge of the one menu item to press.", "light a whole card with three buttons in it."),
          rule("Wait for the person's own action.", "move on when they press it, reach the page or see the section.", "move on after a few seconds."),
          rule("Stay with them when they wander.", "come beside what they pressed and name it: “That's Radio, not Checkbox. Want me to take you back?”", "scold, chase the pointer, or follow every move."),
          rule("Never cover the target.", "sit beside it, cloud on the far side.", "put the orb or the cloud over the thing it names or the thing they pressed."),
          rule("Never press anything for the person.", "go there only when they say “take me there”.", "click the target for them."),
          rule("Never for payments, deletions or submissions.", "show where Pay is, and stop there.", "take them through Confirm payment."),
          rule("Always a way to stop.", "Escape, Stop in the cloud, saying stop, or I'll stay.", "a goal that can only be finished."),
          rule("Works by press, keyboard and touch.", "open the panel from the launcher by press, Enter or Space; Escape closes it.", "open it on hover only."),
          rule("Say so when it does not know.", "“I couldn't find that. Try the name of a component.”", "guess a page and fly there."),
          rule("Stay for the whole flow.", "wait beside the section the person is reading until the goal is really done, then say so and ask “Anything else?”.", "fly home after the first thing it points at."),
          rule("Speak up only when it matters.", "stay quiet while the person is on their way; when they go wrong, say what they found, what fits and offer to take them, in under 20 words.", "comment on every press, or say the same thing twice."),
        ],
      }}
      examples={[
        {
          id: "orb-states",
          title: "The orb's states",
          notes: (
            <>
              Eyes and small body motion only, drawn in the system&apos;s indigo. Each state is <Code>data-state</Code> on the orb, so
              <Code>renderOrb</Code> can swap the drawing (a Rive file) without touching the engine.
            </>
          ),
          code: `<GuideOrb state="pleased" />`,
          render: <OrbStates />,
        },
        {
          id: "its-home",
          title: "Its home",
          notes: (
            <>
              The launcher opens the panel: the orb and a greeting, the ask field, suggestions for this page, search, and the tabs Home,
              Messages, Help and Updates. When the person asks, the orb gathers itself, hops out over the panel&apos;s edge as the panel
              folds into the launcher, and flies to what they need. The <a href="/components/guide-panel">Guide panel</a> page has its rules.
            </>
          ),
          code: `<Guide {...props} panel={(slot) => <GuidePanel {...slot} flows={flows} updates={updates} search={search} />} />`,
          render: <PanelSurfaces />,
        },
        {
          id: "the-bubble",
          title: "The bubble",
          notes: (
            <>
              What the helper says, in one small box at most 220 wide that changes size smoothly as its words change. Replies are small pills,
              side by side; the reply field is one line. Dark by default (<Code>surface=&quot;inverse&quot;</Code>), so the helper never reads as
              part of the page; <Code>surface=&quot;raised&quot;</Code> draws it on the light surface.
            </>
          ),
          code: `<GuideBubble text="That's Radio, not Checkbox. Want me to take you back?" replies={["Show me", "I'll stay"]} />`,
          render: <BubbleSurfaces />,
        },
        {
          id: "what-it-notices",
          title: "What the helper notices while it is helping you",
          notes: (
            <>
              Only while it is helping you, and only on this site: the pages you open and how (the side menu, a link, the search, back),
              what you press and where, the words you search for and the result you open, what you copy (the label of what you copy, never
              your clipboard), the section you are reading, and what you say to the helper. Never what you type into an example or a form
              (only that something was typed), never anything from another tab or site. When the site has the helper&apos;s service, these
              notes and your goal are sent to it to judge whether you are on your way; nothing is kept there. When the helper goes home, it
              forgets all of it. With the service, it also speaks its main sentences after your first press (the small speaker in the bubble mutes it) and can listen when you press Talk, showing the words it heard before it acts on them. It understands, speaks and listens in English only.
            </>
          ),
          code: `<Guide pathname={pathname} resolvePlan={planFor} judge={judge} watch={recorder}>{app}</Guide>`,
          render: <Correction />,
        },
        {
          id: "a-goal",
          title: "A goal",
          notes: "Behind a goal is a private list of places: one target, one sentence and what it waits for. The person never sees the list. Prefer the attributes the system already writes (data-rssb, ids, href); add data-guide only where nothing stable exists.",
          code: planCode,
          render: <ShowMe />,
        },
      ]}
    />
  );
}
