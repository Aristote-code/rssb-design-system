"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function LeaveDeclaration() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="tertiary" leadingIcon="arrow-left">
          Back to declarations
        </Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader icon="status-warning" iconTone="error">
          <ModalTitle>Leave without saving your declaration?</ModalTitle>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Stay on this page</Button>
          </ModalClose>
          <ModalClose>
            <Button variant="destructive-confirm">Leave without saving</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
