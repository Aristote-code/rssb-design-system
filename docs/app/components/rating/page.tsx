import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { FacilityFeedback } from "./_examples/hero";
import { ReadOnly } from "./_examples/read-only";
import { Sizes } from "./_examples/sizes";
import { InputSizes } from "./_examples/input-sizes";
import { Clearable } from "./_examples/clearable";
import { States } from "./_examples/states";
import { FeedbackForm } from "./_examples/feedback-form";
import { FacilityList } from "./_examples/facility-list";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Rating" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "rating", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { Rating } from "@/components/ui/rating";

export function RateVisit({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <Rating
      label="How was the service at the facility?"
      text={{ stars: ["Very poor", "Poor", "Okay", "Good", "Excellent"] }}
      value={value}
      onValueChange={onChange}
      required
    />
  );
}`;

export default function RatingPage() {
  const examples: ComponentExample[] = [
    { id: "read-only", title: "Read-only", notes: ["readOnly shows the stars as one image named \"4.5 out of 5 stars\", halves drawn, with the figure and the count."], code: source("read-only"), render: block("read-only", "fit", <ReadOnly />) },
    { id: "sizes", title: "Sizes", notes: ["sm 16 in a list row or table, md 20 in a form, lg 24 when it is the one question on the screen."], code: source("sizes"), render: block("sizes", "fit", <Sizes />) },
    { id: "input-sizes", title: "Question sizes", notes: ["Every star is a target as tall as a control (36, 40, 48) and at least 24 wide."], code: source("input-sizes"), render: block("input-sizes", "fit", <InputSizes />) },
    { id: "clearable", title: "Clearable", notes: ["For an optional question, clearable lets the chosen star clear the answer."], code: source("clearable"), render: block("clearable", "fit", <Clearable />) },
    { id: "states", title: "Error and disabled", notes: ["The error shows under the stars on submit; a disabled rating keeps its hint to say why."], code: source("states"), render: block("states", "fit", <States />) },
    { id: "feedback-form", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Member: rate a visit", notes: ["The words beside the stars say what each value means."], code: source("feedback-form"), render: block("feedback-form", "form", <FeedbackForm />) },
    { id: "facility-list", title: "Member: choose a facility", notes: ["Read-only sm stars with the figure and the count in each row."], code: source("facility-list"), render: block("facility-list", "form", <FacilityList />) },
    { id: "translated", title: "Kinyarwanda", notes: ["The question, the value words and the star names from text."], code: source("translated"), render: block("translated", "fit", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="rating"
      hero={{ code: source("hero"), render: block("hero", "fit", <FacilityFeedback />) }}
      usage={{
        path: "/app/visits/rate-visit.tsx",
        code: usageCode,
        intro: "Use a rating to ask how good something was on a five-star scale (a facility visit, how a claim was handled), or to show the average others gave. For a yes or no, or named choices, use Radio.",
        guidance: [
          "Ask one clear question as the label; give a word to each value with text.stars.",
          "Always five stars. A different count is a different scale people have to learn.",
          "Read-only ratings show the figure and how many ratings it is from.",
          "Filled stars are the brand colour (bold star); never recolour them yellow.",
          "Validate on submit: never disable the submit button until a star is chosen.",
        ],
      }}
      examples={examples}
    />
  );
}
