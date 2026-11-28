"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast, type ToastVariant } from "@/registry/ui/toast";

const NOTICES: { variant: ToastVariant; title: string }[] = [
  { variant: "success", title: "Receipt RCT-0931 downloaded" },
  { variant: "info", title: "Export started" },
  { variant: "success", title: "Member number copied" },
  { variant: "info", title: "Filters cleared" },
];

function Many() {
  const { toast, dismiss } = useToast();
  return (
    <div className="flex flex-wrap gap-8">
      <Button variant="outline" onClick={() => NOTICES.forEach((n) => toast(n))}>
        Show four toasts
      </Button>
      <Button variant="ghost" onClick={() => dismiss()}>
        Clear all
      </Button>
    </div>
  );
}

export function Stacking() {
  return (
    <ToastProvider>
      <Many />
    </ToastProvider>
  );
}
