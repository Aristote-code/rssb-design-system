"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function RemoveDependant() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="destructive" leadingIcon="user-remove">
          Remove dependant
        </Button>
      </ModalTrigger>
      <ModalContent role="alertdialog">
        <ModalHeader icon="user-remove" iconTone="error">
          <ModalTitle>Remove dependant?</ModalTitle>
          <ModalDescription>Uwase Diane will lose medical cover at the end of this month. You can add her again later.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Keep dependant</Button>
          </ModalClose>
          <ModalClose>
            <Button variant="destructive-confirm">Remove dependant</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
