import { Button } from "@/registry/ui/button";
import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

/* A stage that failed shows status-error and says what to do next. */
export function PaymentFailed() {
  return (
    <Timeline aria-label="Stages of your refund">
      <TimelineItem status="complete" title="Refund approved" time="2 Dec" dateTime="2026-12-02" />
      <TimelineItem status="error" title="Payment failed" time="3 Dec" dateTime="2026-12-03">
        The bank returned the payment: the account number does not match your name.
        <span>
          <Button variant="outline" size="sm">
            Update bank account
          </Button>
        </span>
      </TimelineItem>
      <TimelineItem status="upcoming" title="Payment sent again" />
    </Timeline>
  );
}
