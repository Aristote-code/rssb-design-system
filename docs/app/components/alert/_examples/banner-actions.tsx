"use client";

import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function EmployerBanner() {
  return (
    <Alert
      layout="banner"
      variant="info"
      title="Declare November salaries"
      onDismiss={() => {}}
      actions={
        <>
          <Button variant="outline" size="sm">
            Remind me later
          </Button>
          <Button variant="secondary" size="sm">
            Declare now
          </Button>
        </>
      }
    >
      The declaration for 42 employees is due on 15 December.
    </Alert>
  );
}
