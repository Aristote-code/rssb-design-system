"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function MemberNumber() {
  const { toast } = useToast();
  return (
    <div className="flex flex-wrap items-center gap-12">
      <p className="text-content-regular text-primary">
        Member number <span className="text-content-bold">40021734</span>
      </p>
      <Button
        variant="outline"
        size="sm"
        leadingIcon="copy"
        onClick={() => {
          void navigator.clipboard?.writeText("40021734").catch(() => {});
          toast({ variant: "success", title: "Member number copied" });
        }}
      >
        Copy
      </Button>
    </div>
  );
}

export function CopyMemberNumber() {
  return (
    <ToastProvider>
      <MemberNumber />
    </ToastProvider>
  );
}
