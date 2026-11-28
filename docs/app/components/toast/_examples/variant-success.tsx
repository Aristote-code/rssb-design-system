"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function StatementDownloadedButton() {
  const { toast } = useToast();
  return (
    <Button variant="outline" onClick={() => toast({ variant: "success", title: "Statement downloaded" })}>
      Download statement
    </Button>
  );
}

export function StatementDownloaded() {
  return (
    <ToastProvider>
      <StatementDownloadedButton />
    </ToastProvider>
  );
}
