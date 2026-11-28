"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function ContactSavedButton() {
  const { toast } = useToast();
  return (
    <Button variant="outline" onClick={() => toast({ variant: "success", title: "Contact details saved", description: "We will use 0788 123 456 for payment messages." })}>
      Save contact details
    </Button>
  );
}

export function ContactSaved() {
  return (
    <ToastProvider>
      <ContactSavedButton />
    </ToastProvider>
  );
}
