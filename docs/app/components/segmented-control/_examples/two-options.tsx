import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function FacilityView() {
  return (
    <SegmentedControl aria-label="Show facilities as" defaultValue="list">
      <SegmentedControlItem value="list">List</SegmentedControlItem>
      <SegmentedControlItem value="map">Map</SegmentedControlItem>
    </SegmentedControl>
  );
}
