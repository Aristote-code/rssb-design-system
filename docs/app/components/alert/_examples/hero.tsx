import { Alert } from "@/registry/ui/alert";

export function AlertStatuses() {
  return (
    <div className="grid gap-16">
      <Alert title="Statements for 2026 are ready">Download them from Statements before 31 January.</Alert>
      <Alert tone="success" title="Claim submitted">We will reply within 10 working days.</Alert>
      <Alert tone="warning" title="November contribution due in 3 days">Pay 45,000 RWF by 15 December to avoid a penalty.</Alert>
      <Alert tone="error" title="Payment failed">Your bank declined the payment. No money was taken.</Alert>
    </div>
  );
}
