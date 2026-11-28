"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { OtpInput } from "@/registry/ui/otp-input";

export function ConfirmWithCode() {
  const [code, setCode] = React.useState("");
  return (
    <Modal onOpenChange={() => setCode("")}>
      <ModalTrigger>
        <Button leadingIcon="shield-tick">Change bank account</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader icon="sms">
          <ModalTitle>Enter the code we sent</ModalTitle>
          <ModalDescription>We sent a 6-digit code by SMS to the number ending 4512.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <OtpInput label="Verification code" hideLabel value={code} onValueChange={setCode} />
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Cancel</Button>
          </ModalClose>
          <Button disabled={code.length < 6}>Confirm change</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
