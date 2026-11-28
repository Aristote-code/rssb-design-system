import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function SortClaims() {
  return (
    <div className="flex flex-wrap items-center gap-12">
      <span id="sort-label" className="text-caption-medium text-secondary">
        Sort by
      </span>
      <SegmentedControl aria-labelledby="sort-label" defaultValue="newest" size="sm">
        <SegmentedControlItem value="newest">Newest</SegmentedControlItem>
        <SegmentedControlItem value="amount">Amount</SegmentedControlItem>
        <SegmentedControlItem value="status">Status</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}
