"use client";

import * as React from "react";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

/* The error is shown where it happened (the Alert) and the toast points at it: the toast is never
   the only report. */
function Upload() {
  const { toast } = useToast();
  const [failed, setFailed] = React.useState(false);
  return (
    <div className="grid gap-12">
      <Button
        variant="outline"
        onClick={() => {
          setFailed(true);
          toast({ variant: "error", title: "Upload failed", description: "The birth certificate is larger than 5 MB." });
        }}
      >
        Upload birth certificate
      </Button>
      <Alert variant="error" open={failed}>
        The birth certificate is larger than 5 MB. Upload a smaller scan or photo.
      </Alert>
    </div>
  );
}

export function UploadFailed() {
  return (
    <ToastProvider>
      <Upload />
    </ToastProvider>
  );
}
