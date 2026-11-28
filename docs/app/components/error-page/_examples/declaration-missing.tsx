import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";

/* Employer: an old link to a declaration that was replaced. */
export function DeclarationMissing() {
  return (
    <ErrorPage
      titleAs="h2"
      kind="not-found"
      title="This declaration is no longer here"
      description="The October 2026 declaration was corrected and replaced. Open your declarations to see the current one."
      actions={
        <>
          <Button variant="outline" leadingIcon="arrow-left">Go back</Button>
          <Button leadingIcon="receipt-text">Open declarations</Button>
        </>
      }
    />
  );
}
