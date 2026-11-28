"use client";

import * as React from "react";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

/* The alert region is on the page before anything happens; its message changes after the action,
   so role="status" announces it. */
export function SaveResult() {
  const [saved, setSaved] = React.useState(false);
  return (
    <div className="grid gap-12">
      <Button onClick={() => setSaved(true)}>
        Save contact details
      </Button>
      <Alert live="polite" variant="success" open={saved}>
        Contact details saved.
      </Alert>
    </div>
  );
}
