"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function DeclarationSentButton() {
  const { toast } = useToast();
  return (
    <Button variant="outline" onClick={() => toast({ variant: "success", title: "Declaration sent", description: "November salaries for 42 employees. Reference DCL-2026-1187." })}>
      Send declaration
    </Button>
  );
}

export function DeclarationSent() {
  return (
    <ToastProvider>
      <DeclarationSentButton />
    </ToastProvider>
  );
}
