import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function DependantView() {
  return (
    <SegmentedControl aria-label="Dependants" defaultValue="covered" className="w-full">
      <SegmentedControlItem value="covered">Covered</SegmentedControlItem>
      <SegmentedControlItem value="pending">Pending</SegmentedControlItem>
      <SegmentedControlItem value="removed">Removed</SegmentedControlItem>
    </SegmentedControl>
  );
}
