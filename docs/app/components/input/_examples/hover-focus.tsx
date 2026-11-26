import { Input } from "@/registry/ui/input";

/* Docs only: data-force-field draws hover and focus without a pointer or keyboard (states.css on
   this page). In a product the box draws them itself from :hover and :focus; leave it out. */
export function HoverAndFocus() {
  return (
    <div className="grid gap-24 sm:grid-cols-3">
      <div data-force-field="hover" className="grid min-w-0 content-start gap-8">
        <p className="text-caption-bold text-muted">Hover</p>
        <Input label="Member ID" hint="8 digits, on your card" required name="memberId" inputMode="numeric" defaultValue="40021734" />
      </div>
      <div data-force-field="focus" className="grid min-w-0 content-start gap-8">
        <p className="text-caption-bold text-muted">Focus</p>
        <Input label="Member ID" hint="8 digits, on your card" required name="memberId" inputMode="numeric" defaultValue="40021734" />
      </div>
      <div data-force-field="focus" className="grid min-w-0 content-start gap-8">
        <p className="text-caption-bold text-muted">Focus with an error</p>
        <Input
          label="Member ID"
          hint="8 digits, on your card"
          required
          name="memberId"
          inputMode="numeric"
          defaultValue="4002173"
          error="Enter your member ID as it appears on your card: 8 digits"
        />
      </div>
    </div>
  );
}
