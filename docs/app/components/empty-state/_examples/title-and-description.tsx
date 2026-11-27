import { EmptyState } from "@/registry/ui/empty-state";

export function NoPensionPayments() {
  return (
    <EmptyState
      icon="money"
      title="No pension payments yet"
      description="Your first payment is made at the end of the month after your pension is approved."
    />
  );
}
