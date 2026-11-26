import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

/* sm only in a dense desktop table toolbar used with a pointer: Input and Button both sm. */
export function ContributionsToolbar() {
  return (
    <form noValidate aria-label="Filter contributions" className="flex flex-wrap items-end gap-8">
      <Input size="sm" label="Employer TIN" hideNecessity name="employerTin" inputMode="numeric" spellCheck={false} className="min-w-0 flex-1" />
      <Input size="sm" label="Member ID" hideNecessity name="memberId" inputMode="numeric" spellCheck={false} className="min-w-0 flex-1" />
      <Button size="sm" variant="outline" type="submit">
        Filter
      </Button>
    </form>
  );
}
