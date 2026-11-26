import { ErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

/* A sentence under the heading when the list needs context: here, nothing was sent. */
export function PaymentNotSent() {
  return (
    <div className="grid gap-24">
      <ErrorSummary
        description="Your payment was not sent. Fix these answers and pay again."
        errors={[
          { target: "desc-momo", message: "Enter the MTN or Airtel number that will pay, like 0788 123 456" },
          { target: "desc-amount", message: "Contribution amount must be 500 RWF or more" },
        ]}
      />
      <Input
        id="desc-momo"
        label="Mobile money number"
        error="Enter the MTN or Airtel number that will pay, like 0788 123 456"
        required
        type="tel"
        name="momoNumber"
        autoComplete="tel"
        defaultValue="0722"
      />
      <Input
        id="desc-amount"
        label="Contribution amount in RWF"
        error="Contribution amount must be 500 RWF or more"
        required
        name="amount"
        inputMode="numeric"
        trailingText="RWF"
        defaultValue="300"
      />
    </div>
  );
}
