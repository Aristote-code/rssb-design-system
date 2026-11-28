"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

// The docs demo accepts this password; in a product the server checks it.
const DEMO_PASSWORD = "umurenge-2026";

export function ConfirmPassword() {
  const [open, setOpen] = React.useState(false);
  const [error, setError] = React.useState<string>();
  const [busy, setBusy] = React.useState(false);
  const [confirmed, setConfirmed] = React.useState(false);
  const field = React.useRef<HTMLInputElement>(null);

  const reset = (next: boolean) => {
    setOpen(next);
    setError(undefined);
    setBusy(false);
  };

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={reset}>
        <ModalTrigger>
          <Button variant="outline" leadingIcon="bank">
            Change bank account
          </Button>
        </ModalTrigger>
        <ModalContent dismissible={!busy}>
          <form
            noValidate
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              const password = String(new FormData(e.currentTarget).get("password") ?? "");
              if (!password) {
                setError("Enter your password");
                return field.current?.focus();
              }
              setBusy(true);
              window.setTimeout(() => {
                setBusy(false);
                if (password !== DEMO_PASSWORD) {
                  setError("The password is not right. Check it and try again");
                  field.current?.select();
                  return field.current?.focus();
                }
                setConfirmed(true);
                reset(false);
              }, 800);
            }}
          >
            <ModalHeader icon="lock">
              <ModalTitle>Enter your password to continue</ModalTitle>
              <ModalDescription>We ask before anyone changes where your pension is paid.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col items-start gap-8">
                <Input ref={field} label="Password" name="password" type="password" autoComplete="current-password" required error={error} className="w-full" />
                <Button type="button" variant="link" size="sm">
                  Forgot your password?
                </Button>
              </div>
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline" disabled={busy}>
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit" loading={busy}>
                Confirm password
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {confirmed ? "Password confirmed. You can now change your bank account." : ""}
      </p>
    </div>
  );
}
