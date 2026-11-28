import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

/* Events done by the system or an organisation show a FeaturedIcon in place of an Avatar. */
export function SystemEvents() {
  return (
    <Timeline aria-label="Contribution events">
      <TimelineItem icon="tick-circle" tone="success" title="Payment received" time="14 Dec" dateTime="2026-12-14">
        RWF 1,240,000 from Umucyo Builders Ltd by MTN Mobile Money
      </TimelineItem>
      <TimelineItem icon="timer" tone="warning" title="Reminder sent" time="10 Dec" dateTime="2026-12-10">
        SMS to the employer: November contribution due on 15 December
      </TimelineItem>
      <TimelineItem icon="document-text" tone="neutral" title="Declaration filed" time="5 Dec" dateTime="2026-12-05">
        42 employees declared for November 2026
      </TimelineItem>
    </Timeline>
  );
}
