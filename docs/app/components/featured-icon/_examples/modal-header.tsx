"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

/* ModalHeader draws its icon with FeaturedIcon: variant="ring", size="xl", the tone from iconTone. */
export function RemoveDependant() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="destructive" leadingIcon="trash">
          Remove dependant
        </Button>
      </ModalTrigger>
      <ModalContent role="alertdialog">
        <ModalHeader icon="trash" iconTone="error">
          <ModalTitle>Remove Keza Ishimwe?</ModalTitle>
          <ModalDescription>She will no longer be covered by your medical insurance from 1 December 2026.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Cancel</Button>
          </ModalClose>
          <ModalClose>
            <Button variant="destructive-confirm">Remove dependant</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
