import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

/* Stages: done, in progress and to come, oldest first. */
export function ClaimStages() {
  return (
    <Timeline aria-label="Stages of your claim">
      <TimelineItem status="complete" title="Claim sent" time="25 Nov" dateTime="2026-11-25" />
      <TimelineItem status="complete" title="Documents checked" time="27 Nov" dateTime="2026-11-27" />
      <TimelineItem status="current" title="Medical review">
        A claims officer is checking the treatment. This usually takes 3 working days.
      </TimelineItem>
      <TimelineItem status="upcoming" title="Payment" />
    </Timeline>
  );
}
