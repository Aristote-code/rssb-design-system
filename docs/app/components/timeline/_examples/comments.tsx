import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

export function Comments() {
  return (
    <Timeline aria-label="Comments on the employer's appeal">
      <TimelineItem avatar={{ name: "Ingabire Alice" }} title="Ingabire Alice" time="11:05" dateTime="2026-11-28T11:05">
        Commented
        <TimelineComment>The surcharge for October was applied before the payment cleared. Asking finance to confirm the date.</TimelineComment>
      </TimelineItem>
      <TimelineItem avatar={{ name: "Kamanzi Paul" }} title="Kamanzi Paul, Umucyo Builders Ltd" time="Yesterday" dateTime="2026-11-27">
        Sent an appeal
        <TimelineComment>We paid on 14 November by bank transfer. The receipt is attached to the appeal.</TimelineComment>
      </TimelineItem>
    </Timeline>
  );
}
