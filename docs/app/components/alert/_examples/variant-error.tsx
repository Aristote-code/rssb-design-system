import { Alert } from "@/registry/ui/alert";

export function PaymentFailed() {
  return (
    <Alert variant="error" title="Payment failed">
      Your bank declined the payment of 45,000 RWF. No money was taken.
    </Alert>
  );
}
