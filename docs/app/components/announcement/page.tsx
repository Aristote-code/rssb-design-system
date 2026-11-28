import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { WhatsNewDark } from "./_examples/dark";
import { WhatsNewFromMenu } from "./_examples/from-user-menu";
import { WhatsNewDecember } from "./_examples/hero";
import { WhatsNewImages } from "./_examples/image";
import { ShowOnSignIn } from "./_examples/on-sign-in";
import { WhatsNewStill } from "./_examples/reduced-motion";
import { NewDependants } from "./_examples/single-feature";
import { WhatsNewFrench } from "./_examples/translated";
import { WhatsNewVideo } from "./_examples/video";
import { WhatsNewWithLinks } from "./_examples/with-action";

export const metadata: Metadata = { title: "Announcement" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "announcement", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Announcement } from "@/components/ui/announcement";
import { useSession } from "@/lib/session";
import { markReleaseSeen } from "@/lib/api";

const RELEASE = "2026-12";

/* In the signed-in layout: open once per person per release. */
export function WhatsNew() {
  const { user } = useSession();
  const [open, setOpen] = React.useState(!user.seenReleases.includes(RELEASE));
  return (
    <Announcement
      open={open}
      onOpenChange={setOpen}
      release={RELEASE}
      onSeen={(release) => markReleaseSeen(user.id, release)}
      steps={[
        {
          id: "claim-filters",
          title: "Filter claims by status",
          description: "Find approved, pending or rejected claims in one tap, above your claims list.",
          media: { type: "video", src: "/whats-new/2026-12/claim-filters.mp4", poster: "/whats-new/2026-12/claim-filters.png" },
          action: { label: "Open claims", href: "/claims" },
        },
        {
          id: "statement-pdf",
          title: "Download statements as PDF",
          description: "Keep a copy of any month's contribution statement for your records or your bank.",
          media: { type: "video", src: "/whats-new/2026-12/statement-pdf.mp4", poster: "/whats-new/2026-12/statement-pdf.png" },
        },
      ]}
    />
  );
}`;

const fit = (id: string, node: ReactNode) => (
  <ExampleWidth id={id} width="fit">
    {node}
  </ExampleWidth>
);

export default function AnnouncementPage() {
  const examples: ComponentExample[] = [
    /* ---- Steps ---- */
    {
      id: "three-steps",
      title: "Three features",
      notes: [
        "One feature per step, at most four. The stage shows the whole new screen shrunk into a browser frame, then eases into what changed; a tap point presses the new control and the screen shows the result.",
        "The segment of the current step fills while it plays and the next step starts when it ends. Next, Back and the Left and Right arrow keys move between steps at any time; the last step's button says Got it and closes.",
      ],
      code: source("hero"),
      render: fit("three-steps", <WhatsNewDecember />),
    },
    {
      id: "single-feature",
      title: "One feature",
      notes: [
        "A single step has no step count and no Back. The one segment still shows how far the clip has played.",
        <>
          <Code>action</Code> adds a link to the feature (Open dependants) before the main button, as an outline Button.
        </>,
      ],
      code: source("single-feature"),
      render: fit("single-feature", <NewDependants />),
    },
    {
      id: "with-action",
      title: "With a link to each feature",
      notes: "Each step can carry its own action. Keep it to the place the feature lives (Open claims, Open statements); the window closes when the person follows it, and counts as seen.",
      code: source("with-action"),
      render: fit("with-action", <WhatsNewWithLinks />),
    },

    /* ---- Media ---- */
    {
      id: "video",
      title: "Video",
      notes: [
        <>
          <Code>{'media: { type: "video", src, poster }'}</Code>: the clip plays muted and inline, and the segment fills with its own time. The poster shows
          until it plays, and stands in if the clip cannot load.
        </>,
        <>
          Record clips silent and wordless, 6 to 12 seconds, 16:10 (1280 x 800 or larger), as MP4 (H.264) in <Code>src</Code>, with a WebM in{" "}
          <Code>sources</Code> for browsers without H.264. Start on the whole screen, then ease into the change. Every word goes in the title and text, so
          the three languages read the same clip.
        </>,
      ],
      code: source("video"),
      render: fit("video", <WhatsNewVideo />),
    },
    {
      id: "image",
      title: "Image",
      notes: [
        <>
          <Code>{'media: { type: "image", src, alt }'}</Code>: a still of the new screen at 16:10. Each step shows for <Code>duration</Code> (6 seconds by
          default). The alt text says what the screen shows.
        </>,
        "A single still image has nothing to time, so it shows no progress and no play button.",
      ],
      code: source("image"),
      render: fit("image", <WhatsNewImages />),
    },
    {
      id: "live-demo",
      title: "Live demo",
      notes: [
        <>
          Any React node can be the media: here, real RSSB screens built from the system&apos;s components, scaled into the frame. Read the window&apos;s clock
          with <Code>useAnnouncementPlayback()</Code> (progress, playing, reducedMotion), so pause stops the demo too.
        </>,
        "A live demo stays sharp at any size and needs no recording. It is decorative: the window hides it from assistive tech and makes it inert.",
      ],
      code: source("hero"),
      render: fit("live-demo", <WhatsNewDecember />),
    },

    /* ---- Motion ---- */
    {
      id: "reduced-motion",
      title: "Reduced motion",
      notes: [
        "Under prefers-reduced-motion nothing plays on its own: the poster, or the live demo's still frame with the change highlighted, shows with a large play button in the middle.",
        <>
          A step the person plays never moves on by itself. <Code>reducedMotion</Code> forces this for a product&apos;s own motion setting.
        </>,
      ],
      a11y: "Motion longer than 5 seconds always has a pause button (WCAG 2.2.2), named Pause or Play.",
      code: source("reduced-motion"),
      render: fit("reduced-motion", <WhatsNewStill />),
    },

    /* ---- Where it opens ---- */
    {
      id: "on-sign-in",
      title: "Show once after sign-in",
      notes: [
        <>
          The component stores nothing. Open it on sign-in when the person has not seen the release, and save the release in <Code>onSeen</Code>, which fires
          however the window closes (Got it, the close button, Escape, a link).
        </>,
        "Store it with the person's account, not the browser, so they see it once on every device. Never open it over another modal or in the middle of a task: wait for the home page.",
      ],
      code: source("on-sign-in"),
      render: fit("on-sign-in", <ShowOnSignIn />),
    },
    {
      id: "from-user-menu",
      title: "From the account menu",
      notes: (
        <>
          A What&apos;s new item in the User chip menu reopens the latest announcement. The window is controlled (<Code>open</Code>,{" "}
          <Code>onOpenChange</Code>) and focus returns to the chip when it closes.
        </>
      ),
      code: source("from-user-menu"),
      render: fit("from-user-menu", <WhatsNewFromMenu />),
    },

    /* ---- Screens and themes ---- */
    {
      id: "phone",
      title: "On a phone",
      notes: [
        "Below 640 wide the window is a full-height sheet: the stage keeps its 16:10 shape across the top, the words sit under it and the footer stays at the bottom.",
        "The footer stacks: the step count, then Back and Next sharing the width, then the action. Open this example at phone width to see it.",
      ],
      code: source("hero"),
      render: fit("phone", <WhatsNewDecember />),
    },
    {
      id: "dark",
      title: "Dark",
      notes: [
        "In the dark theme the stage's gradient runs from deep indigo into the brand indigo, and the screen inside the frame follows the dark theme too.",
        <>
          A product follows its own theme; this example sets <Code>data-theme=&quot;dark&quot;</Code> on the window only so it can show dark here.
        </>,
      ],
      code: source("dark"),
      render: fit("dark", <WhatsNewDark />),
    },
    {
      id: "translated",
      title: "Translated",
      notes: [
        <>
          Every word is in the window, never in the clip. Translate the buttons and the step count with <Code>labels</Code>, and set <Code>lang</Code> when the
          steps differ from the page. Longer French titles and text wrap; the window keeps the height of its longest step.
        </>,
      ],
      code: source("translated"),
      render: fit("translated", <WhatsNewFrench />),
    },
  ];

  return (
    <ComponentDocPage
      id="announcement"
      hero={{ code: source("hero"), render: fit("hero", <WhatsNewDecember />) }}
      usage={{
        path: "/app/(signed-in)/whats-new.tsx",
        code: usageCode,
        intro:
          "Use an announcement once after a release, when people sign in, to show what changed and where to find it: a short silent clip or a live demo of each new feature, with its title and one or two sentences. For a decision or a short task, use a Modal; for news that can wait on the page, a banner Alert.",
        guidance: [
          "One feature per step, at most four. Lead with the change people will use most.",
          "The title says what is new in six words or fewer (Filter claims by status). The text says the benefit and where it lives, in one or two sentences.",
          "Show the whole screen first, then the change. Clips are silent and wordless, 6 to 12 seconds, 16:10, MP4 or WebM, with a poster; all words go in the title and text so every language reads them.",
          "Open it once per person per release, after sign-in, on the home page. Save the release in onSeen and offer a What's new item in the account menu to see it again.",
          "Never open it over another modal or in the middle of a task, and never use it for something the person must act on.",
        ],
      }}
      examples={examples}
    />
  );
}
