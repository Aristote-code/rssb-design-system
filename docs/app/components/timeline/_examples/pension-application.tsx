import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

/* Member: where a pension application stands, oldest first. */
export function PensionApplication() {
  return (
    <Timeline aria-label="Your pension application">
      <TimelineItem status="complete" title="Application sent" time="3 Oct" dateTime="2026-10-03">
        Old-age pension, from 1 January 2027
      </TimelineItem>
      <TimelineItem status="complete" title="Service years confirmed" time="21 Oct" dateTime="2026-10-21">
        31 years of contributions from 4 employers
      </TimelineItem>
      <TimelineItem status="current" title="Amount being worked out" />
      <TimelineItem status="upcoming" title="Decision letter" />
      <TimelineItem status="upcoming" title="First payment" />
    </Timeline>
  );
}
