"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function LinkBankAccount() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="bank">
          Link bank account
        </Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader icon="bank">
          <ModalTitle>Get your pension in your bank account</ModalTitle>
          <ModalDescription>We pay your monthly pension into the account you link. It takes about 5 minutes and you need your account number.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Not now</Button>
          </ModalClose>
          <ModalClose>
            <Button>Link bank account</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
