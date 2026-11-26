import { ErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

/* Each target is the id of the Input with that error; the message is the same, word for word. */
export function MemberIdAndPhone() {
  return (
    <div className="grid gap-24">
      <ErrorSummary
        errors={[
          { target: "alone-member-id", message: "Enter your member ID as it appears on your card: 8 digits" },
          { target: "alone-phone", message: "Enter a phone number" },
        ]}
      />
      <Input
        id="alone-member-id"
        label="Member ID"
        hint="8 digits, on your RSSB membership card"
        error="Enter your member ID as it appears on your card: 8 digits"
        required
        name="memberId"
        inputMode="numeric"
        spellCheck={false}
        defaultValue="1043 552"
      />
      <Input id="alone-phone" label="Phone number" error="Enter a phone number" required type="tel" name="phone" autoComplete="tel" />
    </div>
  );
}
