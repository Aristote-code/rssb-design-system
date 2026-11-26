import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

/* One size per row: the Input and the Button beside it share it, aligned on the bottom edge. */
export function FindMemberRows() {
  return (
    <div className="grid gap-24">
      <div className="flex min-w-0 items-end gap-8">
        <Input size="sm" label="Member ID" required name="memberId" inputMode="numeric" spellCheck={false} className="min-w-0 flex-1" />
        <Button size="sm">Find member</Button>
      </div>
      <div className="flex min-w-0 items-end gap-8">
        <Input label="Member ID" required name="memberId" inputMode="numeric" spellCheck={false} className="min-w-0 flex-1" />
        <Button>Find member</Button>
      </div>
      <div className="flex min-w-0 items-end gap-8">
        <Input size="lg" label="Member ID" required name="memberId" inputMode="numeric" spellCheck={false} className="min-w-0 flex-1" />
        <Button size="lg">Find member</Button>
      </div>
    </div>
  );
}
