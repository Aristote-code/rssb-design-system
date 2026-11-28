"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";

/* While the claim is sent, the main Button shows loading; Cancel stays. */
export function Submitting() {
  const [busy, setBusy] = React.useState(false);
  return (
    <ActionFooter>
      <Button variant="outline">Cancel</Button>
      <Button
        loading={busy}
        onClick={() => {
          setBusy(true);
          window.setTimeout(() => setBusy(false), 2000);
        }}
      >
        {busy ? "Submitting" : "Submit claim"}
      </Button>
    </ActionFooter>
  );
}
