import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function StatementPeriod() {
  return (
    <div className="grid justify-items-start gap-8">
      <SegmentedControl aria-label="Statement period" defaultValue="2026" aria-describedby="period-note">
        <SegmentedControlItem value="2024">2024</SegmentedControlItem>
        <SegmentedControlItem value="2025">2025</SegmentedControlItem>
        <SegmentedControlItem value="2026">2026</SegmentedControlItem>
        <SegmentedControlItem value="2027" disabled>
          2027
        </SegmentedControlItem>
      </SegmentedControl>
      <p id="period-note" className="m-0 text-caption-regular text-muted">
        2027 opens in January.
      </p>
    </div>
  );
}
