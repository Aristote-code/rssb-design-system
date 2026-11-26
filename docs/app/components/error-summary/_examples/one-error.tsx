import { ErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

/* Four fields, one mistake: the summary still shows, with one link. */
export function NextOfKinOneError() {
  return (
    <div className="grid gap-24">
      <ErrorSummary errors={[{ target: "one-kin-phone", message: "Enter a phone number for your next of kin, like 0788 123 456" }]} />
      <Input id="one-kin-name" label="Full name of your next of kin" required name="kinName" defaultValue="Uwase Aline" />
      <Input id="one-kin-relationship" label="Relationship to you" hint="For example, wife, son or sister" required name="kinRelationship" defaultValue="Sister" />
      <Input
        id="one-kin-phone"
        label="Phone number of your next of kin"
        error="Enter a phone number for your next of kin, like 0788 123 456"
        required
        type="tel"
        name="kinPhone"
        defaultValue="0788 12"
      />
      <Input id="one-kin-email" label="Email address of your next of kin" type="email" name="kinEmail" />
    </div>
  );
}
