import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function ChartPeriod() {
  return (
    <SegmentedControl aria-label="Chart period" defaultValue="month">
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
      <SegmentedControlItem value="quarter">Quarter</SegmentedControlItem>
      <SegmentedControlItem value="year">Year</SegmentedControlItem>
    </SegmentedControl>
  );
}
