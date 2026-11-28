import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { IdCardPhoto } from "./_examples/hero";
import { Taken } from "./_examples/taken";
import { Face } from "./_examples/face";
import { States } from "./_examples/states";
import { OfficerEvidence } from "./_examples/officer-evidence";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Photo capture" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "photo-capture", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { PhotoCapture } from "@/components/ui/photo-capture";

export function IdPhoto({ photo, onChange, error }: { photo: File | null; onChange: (f: File | null) => void; error?: string }) {
  return (
    <PhotoCapture
      label="Photo of your national ID card"
      hint="JPG, PNG or HEIC, up to 10 MB. All four corners showing."
      maxSize={10 * 1024 * 1024}
      value={photo}
      onPhotoChange={onChange}
      error={error}
      required
    />
  );
}`;

export default function PhotoCapturePage() {
  const examples: ComponentExample[] = [
    { id: "taken", title: "With a photo", notes: ["The preview keeps the frame's shape (an upright page here), with the name, size, Retake and Remove."], code: source("taken"), render: block("taken", "field", <Taken />) },
    { id: "face", title: "A face", notes: ["frame=\"face\" with facing=\"user\" opens the front camera, mirrored as a mirror is."], code: source("face"), render: block("face", "field", <Face />) },
    { id: "states", title: "Error and disabled", notes: ["Errors come from the product on submit, or from a file that is too large or not a photo."], code: source("states"), render: block("states", "field", <States />) },
    { id: "officer-evidence", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Claims officer: site visit", notes: ["The back camera on a tablet; the photo is named after the claim."], code: source("officer-evidence"), render: block("officer-evidence", "form", <OfficerEvidence />) },
    { id: "translated", title: "French", notes: ["Every word comes from text."], code: source("translated"), render: block("translated", "field", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="photo-capture"
      hero={{ code: source("hero"), render: block("hero", "field", <IdCardPhoto />) }}
      usage={{
        path: "/app/register/id-photo.tsx",
        code: usageCode,
        intro: "Use photo capture when people photograph something to add it: an ID card, a paper document, their face for a card. It is a FileUpload with a camera: phones open their camera app, computers a viewfinder, and choosing a file always works.",
        guidance: [
          "Pick the frame that matches the thing: id-card, document or face. The viewfinder crops the shot to it.",
          "Say the types, the size and what a good photo shows in the hint.",
          "Name the file after what it is with fileName (national-id.jpg).",
          "Never make the camera the only way: Choose photo stays, and a refused or missing camera falls back to it.",
          "For several files or PDFs, use FileUpload.",
        ],
      }}
      examples={examples}
    />
  );
}
