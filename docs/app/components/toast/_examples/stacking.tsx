"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast, type ToastTone } from "@/registry/ui/toast";

const NOTICES: { tone: ToastTone; title: string }[] = [
  { tone: "success", title: "Receipt RCT-0931 downloaded" },
  { tone: "info", title: "Export started" },
  { tone: "success", title: "Member number copied" },
  { tone: "info", title: "Filters cleared" },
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
