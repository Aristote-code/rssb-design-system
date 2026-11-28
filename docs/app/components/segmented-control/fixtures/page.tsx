import type { Metadata } from "next";
import { SegmentedControl, SegmentedControlItem, type SegmentedControlSize } from "@/registry/ui/segmented-control";
import { PensionEstimate } from "../_examples/controlled";
import { ViewFrench } from "../_examples/long-labels";

/** Test fixture (not in the nav, not indexed): each size x state, one per [data-case] cell, for tests/segmented-control.test.mjs. */
export const metadata: Metadata = { title: "Segmented control fixtures", robots: { index: false } };

function Set({ size, kase, disabled = false, optionDisabled = false, icons = false }: { size: SegmentedControlSize; kase: string; disabled?: boolean; optionDisabled?: boolean; icons?: boolean }) {
  return (
    <div data-case={kase}>
      <SegmentedControl aria-label={`Period (${kase})`} size={size} defaultValue="month" disabled={disabled} name={`fx-${kase}`}>
        <SegmentedControlItem value="week" icon={icons ? "calendar" : undefined}>
          Week
        </SegmentedControlItem>
        <SegmentedControlItem value="month" icon={icons ? "calendar" : undefined}>
          Month
        </SegmentedControlItem>
        <SegmentedControlItem value="quarter" icon={icons ? "calendar" : undefined} disabled={optionDisabled}>
          Quarter
        </SegmentedControlItem>
        <SegmentedControlItem value="year" icon={icons ? "calendar" : undefined}>
          Year
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}

export default function SegmentedControlFixtures() {
  return (
    <main id="main" className="flex flex-col items-start gap-32 p-24">
      <h1 className="m-0 text-heading-3">Segmented control fixtures</h1>
      <Set size="md" kase="md-default" />
      <Set size="sm" kase="sm-default" />
      <Set size="md" kase="md-option-disabled" optionDisabled />
      <Set size="md" kase="md-disabled" disabled />
      <Set size="md" kase="md-icons" icons />
      <div data-case="no-default">
        <SegmentedControl aria-label="No default">
          <SegmentedControlItem value="a" disabled>
            First
          </SegmentedControlItem>
          <SegmentedControlItem value="b">Second</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <form data-case="form" id="fx-form">
        <SegmentedControl aria-label="Sort" name="sort" defaultValue="amount">
          <SegmentedControlItem value="newest">Newest</SegmentedControlItem>
          <SegmentedControlItem value="amount">Amount</SegmentedControlItem>
        </SegmentedControl>
      </form>
      <div data-case="controlled">
        <PensionEstimate />
      </div>
      <div data-case="long" className="w-full max-w-measure-narrow">
        <ViewFrench />
      </div>
    </main>
  );
}
