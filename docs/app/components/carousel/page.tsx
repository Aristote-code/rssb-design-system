import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { EvidencePhotos } from "./_examples/hero";
import { Onboarding } from "./_examples/onboarding";
import { Documents } from "./_examples/documents";
import { Autoplay } from "./_examples/autoplay";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Carousel" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "carousel", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { Carousel, CarouselSlide } from "@/components/ui/carousel";

export function EvidencePhotos({ photos }: { photos: { src: string; alt: string }[] }) {
  return (
    <Carousel label="Photos of the accident scene" aspect="photo">
      {photos.map((p) => (
        <CarouselSlide key={p.src} label={p.alt}>
          <img src={p.src} alt={p.alt} className="size-full object-cover" />
        </CarouselSlide>
      ))}
    </Carousel>
  );
}`;

export default function CarouselPage() {
  const examples: ComponentExample[] = [
    { id: "onboarding", title: "Controls below", notes: ["controls=\"below\" for slides of text and an illustration: Previous, the dots and Next under the slides."], code: source("onboarding"), render: block("onboarding", "form", <Onboarding />) },
    { id: "documents", title: "Controlled", notes: ["index and onIndexChange keep a page count or a list beside it in step."], code: source("documents"), render: block("documents", "form", <Documents />) },
    { id: "autoplay", title: "Autoplay", notes: ["Avoid it. When used: at least 5 seconds a slide, a Pause button, paused on hover and focus, and paused from the start under reduced motion."], code: source("autoplay"), render: block("autoplay", "form", <Autoplay />) },
    { id: "translated", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Kinyarwanda", notes: ["Every word comes from text."], code: source("translated"), render: block("translated", "form", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="carousel"
      hero={{ code: source("hero"), render: block("hero", "form", <EvidencePhotos />) }}
      usage={{
        path: "/app/claims/evidence-photos.tsx",
        code: usageCode,
        intro: "Use a carousel to look through a short set one at a time: the photos of evidence on a claim, an onboarding of three screens. Anything people must read or compare goes in a list or a grid instead.",
        guidance: [
          "Two to about seven slides; more belongs in a grid or a list.",
          "Never autoplay important content. If you must, keep the Pause button and five seconds or more a slide.",
          "Give every photo alt text, and each slide a label that says what it shows.",
          "overlay for photos, below for slides with text.",
          "Do not put the only copy of something important on a slide after the first.",
        ],
      }}
      examples={examples}
    />
  );
}
