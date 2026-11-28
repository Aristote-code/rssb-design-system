import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function AmountView() {
  return (
    <SegmentedControl aria-label="Show amounts" defaultValue="monthly">
      <SegmentedControlItem value="monthly" data-force-state="focus">
        Monthly
      </SegmentedControlItem>
      <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
    </SegmentedControl>
  );
}
