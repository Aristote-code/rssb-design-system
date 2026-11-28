"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function LongToastButton() {
  const { toast } = useToast();
  return (
    <Button variant="outline" onClick={() => toast({ title: "Export started", description: "We will email the file when it is ready.", duration: 10000 })}>
      Export members
    </Button>
  );
}

export function LongToast() {
  return (
    <ToastProvider>
      <LongToastButton />
    </ToastProvider>
  );
}
