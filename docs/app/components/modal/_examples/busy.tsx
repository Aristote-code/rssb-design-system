"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

/* Stands in for the RSSB service. */
const cancelInstruction = () => new Promise<void>((resolve) => setTimeout(resolve, 1800));

export function CancelPaymentInstruction() {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  async function confirm() {
    setBusy(true);
    await cancelInstruction();
    setBusy(false);
    setOpen(false);
    setDone(true);
  }

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={setOpen}>
        <ModalTrigger>
          <Button variant="destructive">Cancel standing order</Button>
        </ModalTrigger>
        <ModalContent role="alertdialog" dismissible={!busy}>
          <ModalHeader icon="card" iconTone="error">
            <ModalTitle>Cancel standing order?</ModalTitle>
            <ModalDescription>Your monthly 25,000 RWF payment to your savings account will stop from December 2026.</ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button variant="outline" disabled={busy}>
                Keep standing order
              </Button>
            </ModalClose>
            <Button variant="destructive-confirm" loading={busy} onClick={confirm}>
              Cancel standing order
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {done ? "Standing order cancelled" : ""}
      </p>
    </div>
  );
}
