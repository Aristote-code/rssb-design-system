"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function PaymentReminders() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="notification">
          Payment reminders
        </Button>
      </ModalTrigger>
      <ModalContent align="center">
        <ModalHeader icon="sms-notification">
          <ModalTitle>Turn on payment reminders?</ModalTitle>
          <ModalDescription>We send an SMS 3 days before each contribution is due.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Not now</Button>
          </ModalClose>
          <ModalClose>
            <Button>Turn on reminders</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
