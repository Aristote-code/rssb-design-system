import { Badge } from "@/registry/ui/badge";
import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

export function StatusChanges() {
  return (
    <Timeline aria-label="Status changes">
      <TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean" time="10:42" dateTime="2026-11-28T10:42">
        <span className="flex flex-wrap items-center gap-8">
          Changed the status <Badge variant="warning">Changes requested</Badge> to <Badge variant="primary">In review</Badge>
        </span>
      </TimelineItem>
      <TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean" time="26 Nov" dateTime="2026-11-26">
        <span className="flex flex-wrap items-center gap-8">
          Changed the status <Badge variant="primary">In review</Badge> to <Badge variant="warning">Changes requested</Badge>
        </span>
      </TimelineItem>
    </Timeline>
  );
}
