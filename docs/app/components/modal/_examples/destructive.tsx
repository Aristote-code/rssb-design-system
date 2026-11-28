"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function DeleteDraftClaim() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="destructive" leadingIcon="trash">
          Delete claim
        </Button>
      </ModalTrigger>
      <ModalContent role="alertdialog">
        <ModalHeader icon="trash" iconTone="error">
          <ModalTitle>Delete unsent claim?</ModalTitle>
          <ModalDescription>The unsent claim CLM-2026-0142 and its 3 documents will be deleted. You cannot undo this.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Keep claim</Button>
          </ModalClose>
          <ModalClose>
            <Button variant="destructive-confirm">Delete claim</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
