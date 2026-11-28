"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Textarea } from "@/registry/ui/textarea";

export function ApproveClaim() {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={setOpen}>
        <ModalTrigger>
          <Button leadingIcon="tick-circle">Approve claim</Button>
        </ModalTrigger>
        <ModalContent size="md" dismissible={!busy}>
          <form
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              setBusy(true);
              window.setTimeout(() => {
                setBusy(false);
                setOpen(false);
                setDone(true);
              }, 1000);
            }}
          >
            <ModalHeader icon="tick-circle">
              <ModalTitle>Approve claim CL-2026-0412?</ModalTitle>
              <ModalDescription>RWF 184,500 will be paid to the member within 3 working days.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-24">
                <Card variant="subtle" padding="md">
                  <DescriptionList columns={2}>
                    <DescriptionItem label="Member">Uwase Mutoni</DescriptionItem>
                    <DescriptionItem label="Amount" amount={184500} />
                    <DescriptionItem label="Health facility">King Faisal Hospital</DescriptionItem>
                    <DescriptionItem label="Paid to">MTN MoMo ending 4512</DescriptionItem>
                  </DescriptionList>
                </Card>
                {/* Optional: approving needs no explanation, but a note helps the next officer. */}
                <Textarea label="Note" hint="Only RSSB staff can read it" rows={3} name="note" />
              </div>
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline" disabled={busy}>
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit" loading={busy}>
                Approve claim
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {done ? "Claim CL-2026-0412 approved." : ""}
      </p>
    </div>
  );
}
