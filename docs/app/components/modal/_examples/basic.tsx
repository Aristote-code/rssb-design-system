"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function SignOut() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="logout">
          Sign out
        </Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader icon="logout">
          <ModalTitle>Sign out of RSSB?</ModalTitle>
          <ModalDescription>You will need your member ID and password to sign in again.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Stay signed in</Button>
          </ModalClose>
          <ModalClose>
            <Button>Sign out</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
