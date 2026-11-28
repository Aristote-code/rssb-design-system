"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function SubmitDeclaration() {
  return (
    <Modal>
      <ModalTrigger>
        <Button>Submit declaration</Button>
      </ModalTrigger>
      <ModalContent role="alertdialog">
        <ModalHeader icon="document-upload">
          <ModalTitle>Submit declaration for October 2026?</ModalTitle>
          <ModalDescription>You cannot change it once it is submitted. To correct it later, you will need to send an amended declaration.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Check again</Button>
          </ModalClose>
          <ModalClose>
            <Button>Submit declaration</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
