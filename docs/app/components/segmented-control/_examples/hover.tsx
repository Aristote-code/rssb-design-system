import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function MapLayer() {
  return (
    <SegmentedControl aria-label="Facilities shown" defaultValue="hospitals">
      <SegmentedControlItem value="hospitals">Hospitals</SegmentedControlItem>
      <SegmentedControlItem value="centres">Health centres</SegmentedControlItem>
      <SegmentedControlItem value="pharmacies">Pharmacies</SegmentedControlItem>
    </SegmentedControl>
  );
}
