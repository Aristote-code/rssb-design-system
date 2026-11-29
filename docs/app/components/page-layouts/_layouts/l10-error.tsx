"use client";

import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";
import { LayoutShell } from "./shell";

/* L10 Error: the Error page in the main region of the product's own shell (the public shell before sign-in). */
export function ErrorLayout() {
  return (
    <LayoutShell id="l10" variant="staff">
      <ErrorPage
        inShell
        titleAs="h2"
        kind="not-found"
        actions={
          <>
            <Button variant="outline" leadingIcon="arrow-left">Go back</Button>
            <Button leadingIcon="home">Go to dashboard</Button>
          </>
        }
      />
    </LayoutShell>
  );
}
