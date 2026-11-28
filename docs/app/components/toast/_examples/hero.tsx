"use client";

import { Button } from "@/registry/ui/button";
import { Toast } from "@/registry/ui/toast";

/* A static stack, as the Notifications region draws it. In a product, show toasts with useToast. */
export function ToastStack() {
  return (
    <ol className="grid gap-8">
      <li>
        <Toast variant="success" title="Bank details saved" description="Pension payments go to Bank of Kigali, account ending 4821." onDismiss={() => {}} />
      </li>
      <li>
        <Toast
          title="Dependant removed"
          onDismiss={() => {}}
          action={
            <Button variant="link" size="sm">
              Undo
            </Button>
          }
        />
      </li>
    </ol>
  );
}
