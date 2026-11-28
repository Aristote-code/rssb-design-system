import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function HistoryRange() {
  return (
    <SegmentedControl aria-label="Payment history" defaultValue="3m">
      <SegmentedControlItem value="1m">1 month</SegmentedControlItem>
      <SegmentedControlItem value="3m">3 months</SegmentedControlItem>
      <SegmentedControlItem value="6m">6 months</SegmentedControlItem>
      <SegmentedControlItem value="1y">1 year</SegmentedControlItem>
      <SegmentedControlItem value="all">All</SegmentedControlItem>
    </SegmentedControl>
  );
}
