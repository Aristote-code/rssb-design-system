import { Button } from "@/registry/ui/button";
import { LookupResult } from "@/registry/ui/lookup";

/* Nothing matches: say the number back, how to check it, and the ways on. */
export function NotFound() {
  return (
    <LookupResult
      status="not-found"
      query="1199580023450099"
      eligibility={{ title: "No member found for 1199580023450099", description: "Check the number with the member. A National ID has 16 digits." }}
      actions={
        <>
          <Button variant="outline">Try again</Button>
          <Button leadingIcon="user-add">Register member</Button>
        </>
      }
    />
  );
}
