import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function ClaimsLayout() {
  return (
    <SegmentedControl aria-label="Show claims as" defaultValue="list">
      <SegmentedControlItem value="list" icon="task-square">
        List
      </SegmentedControlItem>
      <SegmentedControlItem value="cards" icon="category">
        Cards
      </SegmentedControlItem>
      <SegmentedControlItem value="calendar" icon="calendar">
        Calendar
      </SegmentedControlItem>
    </SegmentedControl>
  );
}
