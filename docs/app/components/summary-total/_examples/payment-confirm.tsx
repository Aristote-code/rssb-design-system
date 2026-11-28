import { Button } from "@/registry/ui/button";
import { SummaryTotal } from "@/registry/ui/summary-total";

export function PaymentConfirm() {
  return (
    <div className="flex flex-col gap-16">
      <SummaryTotal
        title="Pay with MTN Mobile Money"
        titleAs="h2"
        items={[
          { label: "Ejo Heza saving", value: "RWF 20,000" },
          { label: "Transaction fee", value: "RWF 0" },
        ]}
        label="You pay"
        value="RWF 20,000"
        description="From 078 123 4567. You will get a prompt on your phone to confirm."
      />
      <div className="flex flex-wrap justify-end gap-12">
        <Button variant="secondary">Back</Button>
        <Button variant="primary">Pay RWF 20,000</Button>
      </div>
    </div>
  );
}
