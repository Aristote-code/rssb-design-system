"use client";

import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function DeadlineBanner() {
  return (
    <Alert
      layout="banner"
      variant="warning"
      title="Contribution deadline on 15 December"
      onDismiss={() => {}}
      actions={
        <Button variant="secondary" size="sm">
          Pay November
        </Button>
      }
    >
      Pay 3,865,200 RWF to avoid a 1.5% penalty.
    </Alert>
  );
}
