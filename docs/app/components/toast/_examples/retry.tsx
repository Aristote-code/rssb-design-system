"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function Download() {
  const { toast } = useToast();
  const attempt = () =>
    toast({
      id: "statement-download",
      variant: "error",
      title: "Statement not downloaded",
      description: "The connection was lost. Your statement is still in Statements.",
      action: { label: "Try again", onClick: () => toast({ id: "statement-download", variant: "success", title: "Statement downloaded" }) },
    });
  return (
    <Button variant="outline" leadingIcon="document-download" onClick={attempt}>
      Download 2026 statement
    </Button>
  );
}

export function RetryDownload() {
  return (
    <ToastProvider>
      <Download />
    </ToastProvider>
  );
}
