import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

/* Member notifications: events not seen yet carry the unread dot. */
export function UnreadFeed() {
  return (
    <Timeline size="sm" aria-label="Notifications">
      <TimelineItem icon="tick-circle" tone="success" title="Claim approved" time="2 hours ago" dateTime="2026-11-28T08:40" unread>
        CLM-2026-0142 will be paid to your bank account within 5 days.
      </TimelineItem>
      <TimelineItem icon="wallet-money" title="Contribution received" time="Yesterday" dateTime="2026-11-27" unread>
        Umucyo Builders Ltd paid your October contribution.
      </TimelineItem>
      <TimelineItem icon="document-text" tone="neutral" title="Statement ready" time="1 Nov" dateTime="2026-11-01">
        Your October statement is in Documents.
      </TimelineItem>
    </Timeline>
  );
}
