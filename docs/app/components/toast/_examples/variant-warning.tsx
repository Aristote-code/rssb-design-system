"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function SavedWithWarningButton() {
  const { toast } = useToast();
  return (
    <Button variant="outline" onClick={() => toast({ variant: "warning", title: "Phone number saved", description: "Verify it with the code we sent before you can sign in with it." })}>
      Save phone number
    </Button>
  );
}

export function SavedWithWarning() {
  return (
    <ToastProvider>
      <SavedWithWarningButton />
    </ToastProvider>
  );
}
