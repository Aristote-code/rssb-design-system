import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

export function SmallTimeline() {
  return (
    <Timeline size="sm" aria-label="Recent activity">
      <TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean" time="10:42" dateTime="2026-11-28T10:42">
        Assigned the claim to himself
      </TimelineItem>
      <TimelineItem icon="receipt-text" title="System" time="09:03" dateTime="2026-11-28T09:03">
        Claim received
      </TimelineItem>
    </Timeline>
  );
}
