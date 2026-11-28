"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

/* Stands in for the RSSB service: the first attempt fails. */
let attempts = 0;
const payContribution = () => new Promise<boolean>((resolve) => setTimeout(() => resolve(++attempts % 2 === 0), 1200));

export function PayContribution() {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  async function pay() {
    setBusy(true);
    setFailed(false);
    const ok = await payContribution();
    setBusy(false);
    if (ok) setOpen(false);
    else setFailed(true);
  }

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setFailed(false);
      }}
    >
      <ModalTrigger>
        <Button leadingIcon="wallet-money">Pay contribution</Button>
      </ModalTrigger>
      <ModalContent dismissible={!busy}>
        <ModalHeader icon="wallet-money">
          <ModalTitle>Pay 45,000 RWF with MTN MoMo?</ModalTitle>
          <ModalDescription>We will send a payment request to 078 *** 4512. Approve it on your phone.</ModalDescription>
        </ModalHeader>
        {failed && (
          <ModalBody>
            <p role="alert" className="m-0 flex gap-8 text-caption-medium text-error">
              <Icon name="status-error" size={20} />
              <span className="min-w-0">The payment request could not be sent. Check that your phone is on and try again.</span>
            </p>
          </ModalBody>
        )}
        <ModalFooter>
          <ModalClose>
            <Button variant="outline" disabled={busy}>
              Cancel
            </Button>
          </ModalClose>
          <Button loading={busy} onClick={pay}>
            {failed ? "Try again" : "Pay 45,000 RWF"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
