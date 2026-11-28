"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function DraftSavedButton() {
  const { toast } = useToast();
  return (
    <Button variant="outline" onClick={() => toast({ title: "Draft saved", description: "Your claim is kept for 30 days." })}>
      Save draft
    </Button>
  );
}

export function DraftSaved() {
  return (
    <ToastProvider>
      <DraftSavedButton />
    </ToastProvider>
  );
}
