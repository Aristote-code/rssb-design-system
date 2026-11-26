"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

/* Submit with the field empty: the summary appears and takes focus. */
export function FocusCase() {
  const summary = useErrorSummary();
  const [error, setError] = React.useState<string | undefined>();
  return (
    <form
      noValidate
      className="grid gap-16"
      onSubmit={(event) => {
        event.preventDefault();
        const empty = !String(new FormData(event.currentTarget).get("fxFocusName") ?? "").trim();
        setError(empty ? "Enter your full name" : undefined);
        if (empty) summary.focus();
      }}
    >
      <ErrorSummary ref={summary.ref} id="fx-focus-summary" errors={error ? [{ target: "fx-focus-name", message: error }] : []} />
      <Input id="fx-focus-name" label="Full name" error={error} required name="fxFocusName" />
      <Button type="submit" id="fx-focus-submit">
        Save
      </Button>
    </form>
  );
}
