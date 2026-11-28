"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Modal, ModalBody, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function ReviewClaim() {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const submit = () => {
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setOpen(false);
      setSubmitted(true);
    }, 1200);
  };

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={setOpen}>
        <ModalTrigger>
          <Button>Review and submit</Button>
        </ModalTrigger>
        <ModalContent size="md" role="alertdialog" dismissible={!busy}>
          <ModalHeader icon="receipt-text">
            <ModalTitle>Submit your claim?</ModalTitle>
            <ModalDescription>Check the details. You cannot change the claim once it is submitted.</ModalDescription>
          </ModalHeader>
          <ModalBody>
            <Card variant="subtle" padding="md">
              <div className="flex flex-col gap-16">
                {/* The amount first and large: it is what the person checks most. */}
                <div className="flex flex-col gap-4">
                  <span className="text-caption-regular text-secondary">Amount claimed</span>
                  <span className="text-heading-3 text-primary tabular-nums">RWF 184,500</span>
                </div>
                <DescriptionList columns={2}>
                  <DescriptionItem label="Claim type">Medical refund</DescriptionItem>
                  <DescriptionItem label="Patient">Uwase Mutoni</DescriptionItem>
                  <DescriptionItem label="Health facility">King Faisal Hospital</DescriptionItem>
                  <DescriptionItem label="Date of treatment" date="2026-11-12" />
                  <DescriptionItem label="Paid to">MTN MoMo ending 4512</DescriptionItem>
                  <DescriptionItem label="Documents">3 files</DescriptionItem>
                </DescriptionList>
              </div>
            </Card>
          </ModalBody>
          <ModalFooter>
            {/* Edit goes back to the claim form with everything kept: it closes without acting. */}
            <Button variant="outline" leadingIcon="edit" disabled={busy} onClick={() => setOpen(false)}>
              Edit claim
            </Button>
            <Button loading={busy} onClick={submit}>
              Submit claim
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {submitted ? "Claim submitted." : ""}
      </p>
    </div>
  );
}
