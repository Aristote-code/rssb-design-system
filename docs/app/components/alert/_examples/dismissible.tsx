"use client";

import * as React from "react";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function DismissibleNotice() {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="grid gap-12">
      <Alert open={open} onDismiss={() => setOpen(false)} title="New: download statements as PDF">
        Statements now open in any PDF reader and print on one page.
      </Alert>
      {open ? null : (
        <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setOpen(true)}>
          Show the notice again
        </Button>
      )}
    </div>
  );
}
