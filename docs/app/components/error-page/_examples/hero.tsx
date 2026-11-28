import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";

/* Not found (404): a way back and the main action. */
export function NotFound() {
  return (
    <ErrorPage
      kind="not-found"
      actions={
        <>
          <Button variant="outline" leadingIcon="arrow-left">Go back</Button>
          <Button leadingIcon="home">Go to dashboard</Button>
        </>
      }
    />
  );
}
