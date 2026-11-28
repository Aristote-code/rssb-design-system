import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function PaymentFrequency() {
  return (
    <div className="grid justify-items-start gap-8">
      <SegmentedControl aria-label="Payment frequency" defaultValue="monthly" disabled aria-describedby="frequency-note">
        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
        <SegmentedControlItem value="quarterly">Quarterly</SegmentedControlItem>
      </SegmentedControl>
      <p id="frequency-note" className="m-0 text-caption-regular text-muted">
        Your employer sets how often you pay.
      </p>
    </div>
  );
}
