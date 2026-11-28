import { Button } from "@/registry/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function ContributionsHeader() {
  return (
    <div className="flex flex-wrap items-center gap-12">
      <SegmentedControl aria-label="Contributions period" defaultValue="year">
        <SegmentedControlItem value="month">Month</SegmentedControlItem>
        <SegmentedControlItem value="year">Year</SegmentedControlItem>
      </SegmentedControl>
      <Button variant="outline" leadingIcon="document-download">
        Download statement
      </Button>
    </div>
  );
}
