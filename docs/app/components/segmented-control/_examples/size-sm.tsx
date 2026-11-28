import { Button } from "@/registry/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function ClaimsToolbar() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <SegmentedControl aria-label="Claim status" defaultValue="pending" size="sm">
        <SegmentedControlItem value="pending">Pending</SegmentedControlItem>
        <SegmentedControlItem value="paid">Paid</SegmentedControlItem>
        <SegmentedControlItem value="all">All</SegmentedControlItem>
      </SegmentedControl>
      <Button variant="outline" size="sm" leadingIcon="filter">
        Filters
      </Button>
      <Button variant="outline" size="sm" leadingIcon="export">
        Export
      </Button>
    </div>
  );
}
