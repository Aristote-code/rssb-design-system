import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { Tutorial } from "./_examples/hero";
import { Silent } from "./_examples/silent";
import { WithTranscript } from "./_examples/with-transcript";
import { ErrorState } from "./_examples/error";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Video player" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "video-player", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { VideoPlayer } from "@/components/ui/video-player";

export function Tutorial() {
  return (
    <VideoPlayer
      title="How to filter your claims"
      src="/help/claims-filter.mp4"
      poster="/help/claims-filter.png"
      captions={[{ src: "/help/claims-filter.en.vtt", srclang: "en", label: "English", default: true }]}
    />
  );
}`;

export default function VideoPlayerPage() {
  const examples: ComponentExample[] = [
    { id: "silent", title: "No speech", notes: ["noSpeech for a silent screen recording: no captions needed, no captions button."], code: source("silent"), render: block("silent", "form", <Silent />) },
    { id: "with-transcript", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Employer: with a transcript", notes: ["A transcript under the video for people who would rather read, or cannot play it."], code: source("with-transcript"), render: block("with-transcript", "form", <WithTranscript />) },
    { id: "error", title: "Could not load", notes: ["The reason shows in the picture; the controls stay but Play is unavailable."], code: source("error"), render: block("error", "form", <ErrorState />) },
    { id: "translated", title: "Kinyarwanda", notes: ["Control names from text, captions in the member's language."], code: source("translated"), render: block("translated", "form", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="video-player"
      hero={{ code: source("hero"), render: block("hero", "form", <Tutorial />) }}
      usage={{
        path: "/app/help/tutorial.tsx",
        code: usageCode,
        intro: "Use the video player for tutorials and explainers: how to declare employees, how to follow a claim. Every video with speech has captions; a transcript under it helps people on slow connections.",
        guidance: [
          "Give every video with speech captions in each language you offer; noSpeech only for silent recordings.",
          "Name it with title, as people would search for it.",
          "Give a poster that shows what the video is about.",
          "Never autoplay; people press Play.",
          "Keep tutorials short (under two minutes) and offer the transcript or the steps in text too.",
        ],
      }}
      examples={examples}
    />
  );
}
