"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function ChangePhoneNumber() {
  const [open, setOpen] = React.useState(false);
  const [phone, setPhone] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [saved, setSaved] = React.useState<string>();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const digits = phone.replace(/\s/g, "");
    if (!/^07[2389]\d{7}$/.test(digits)) {
      setError("Enter a Rwandan mobile number, like 078 123 4567");
      return;
    }
    setSaved(digits.slice(-4));
    setOpen(false);
  }

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) {
            setPhone("");
            setError(undefined);
          }
        }}
      >
        <ModalTrigger>
          <Button variant="outline" leadingIcon="call">
            Change phone number
          </Button>
        </ModalTrigger>
        <ModalContent>
          <form noValidate onSubmit={submit} className="contents">
            <ModalHeader icon="call">
              <ModalTitle>Change phone number</ModalTitle>
              <ModalDescription>We send payment reminders and sign-in codes to this number.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <Input label="New phone number" type="tel" inputMode="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} error={error} hint="A mobile number in Rwanda" />
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit">Save number</Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {saved ? `Phone number saved: ending ${saved}` : ""}
      </p>
    </div>
  );
}
