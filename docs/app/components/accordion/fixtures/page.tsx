import type { Metadata } from "next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionVariant } from "@/registry/ui/accordion";
import { ReviewChecklist } from "../_examples/controlled";
import { FaqKinyarwanda } from "../_examples/long-titles";

/** Test fixture (not in the nav, not indexed): each variant x type x state, one per [data-case] cell, for tests/accordion.test.mjs. */
export const metadata: Metadata = { title: "Accordion fixtures", robots: { index: false } };

const ITEMS = [
  { value: "one", title: "Patient", body: "Patient body", icon: "user" as const },
  { value: "two", title: "Care", body: "Treatment body", icon: "health" as const },
  { value: "three", title: "Decision", body: "Decision body", icon: "task-square" as const, disabled: true },
  { value: "four", title: "Files", body: "Attachments body accident report", icon: "document" as const },
];

function Set({ kase, variant = "separated", type = "multiple", count = 4, icons = false, defaultValue }: { kase: string; variant?: AccordionVariant; type?: "multiple" | "single"; count?: number; icons?: boolean; defaultValue?: string[] }) {
  return (
    <div data-case={kase} className="w-full max-w-measure-narrow">
      <Accordion id={`fx-${kase}`} variant={variant} type={type} defaultValue={defaultValue}>
        {ITEMS.slice(0, count).map((i) => (
          <AccordionItem key={i.value} value={i.value} disabled={i.disabled}>
            <AccordionTrigger icon={icons ? i.icon : undefined}>{kase === "separated" ? i.title : `${i.title} (${kase})`}</AccordionTrigger>
            <AccordionContent>{i.body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

export default function AccordionFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-heading-3">Accordion fixtures</h1>
      <h2 className="m-0 text-heading-4">Cases</h2>
      <Set kase="separated" />
      <Set kase="separated-open" defaultValue={["two"]} icons />
      <Set kase="flush" variant="flush" />
      <Set kase="single" type="single" count={2} />
      <Set kase="three" count={2} />
      <div data-case="controlled" className="w-full max-w-measure-narrow">
        <ReviewChecklist />
      </div>
      <div data-case="long" className="w-full max-w-measure-narrow">
        <FaqKinyarwanda />
      </div>
    </main>
  );
}
