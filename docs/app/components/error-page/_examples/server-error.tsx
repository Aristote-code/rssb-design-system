import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";
import { Link } from "@/registry/ui/link";

/* Server error (500): Try again, a reference for support and a help line. */
export function ServerError() {
  return (
    <ErrorPage
      titleAs="h2"
      kind="server-error"
      reference="7F3A-21C9"
      actions={
        <>
          <Button variant="outline" leadingIcon="home">Go to dashboard</Button>
          <Button leadingIcon="refresh">Try again</Button>
        </>
      }
    >
      If it keeps happening, call RSSB on <Link href="tel:4044">4044</Link> and give the reference below.
    </ErrorPage>
  );
}
