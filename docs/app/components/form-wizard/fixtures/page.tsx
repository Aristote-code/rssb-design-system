import type { Metadata } from "next";
import { FirstStep } from "../_examples/first-step";
import { PensionApplication } from "../_examples/hero";
import { ReviewStep } from "../_examples/review";
import { Translated } from "../_examples/translated";

/** Test fixture (not in the nav, not indexed): the interactive pension application, a first step, a review step and Kinyarwanda, one per [data-case] cell, for tests/form-wizard.test.mjs. */
export const metadata: Metadata = { title: "Form wizard fixtures", robots: { index: false } };

export default function FormWizardFixtures() {
  return (
    <main id="main" className="flex flex-col gap-64 p-24">
      <p className="m-0 text-feature-bold text-primary">Form wizard fixtures</p>
      <div data-case="interactive">
        <PensionApplication />
      </div>
      <div data-case="first">
        <FirstStep />
      </div>
      <div data-case="review">
        <ReviewStep />
      </div>
      <div data-case="rw">
        <Translated />
      </div>
    </main>
  );
}
