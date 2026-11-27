import { Button } from "@/registry/ui/button";
import { Spinner } from "@/registry/ui/spinner";

export function ApproveOnYourPhone() {
  return (
    <section aria-labelledby="momo-title" className="grid justify-items-start gap-16 rounded-lg border border-default bg-surface p-24">
      <h4 id="momo-title" className="text-highlight-medium text-primary">
        Approve the payment on your phone
      </h4>
      <p className="text-content-regular text-secondary">
        We sent a request for RWF 15,000 to 078 123 4567. Enter your Mobile Money PIN on your phone to pay your contribution.
      </p>
      <Spinner label="Waiting for your approval" />
      <Button variant="outline">Cancel payment</Button>
    </section>
  );
}
