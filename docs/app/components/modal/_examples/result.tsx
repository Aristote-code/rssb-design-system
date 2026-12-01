"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

/* Results a person must acknowledge before going on. The title says what happened in words;
   one sentence says what happens next; the main Button stays primary for every result. A milestone
   the person worked for (an application sent) celebrates, and its reference has its own box. */
export function PaymentResults() {
  return (
    <div className="flex flex-wrap justify-center gap-8">
      <Modal>
        <ModalTrigger>
          <Button variant="outline">Show application sent</Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader result="success" celebrate reference={{ label: "Application number", value: "PA2502A014" }}>
            <ModalTitle>Application sent</ModalTitle>
            <ModalDescription>We will text you when it is reviewed. Keep this number to follow your application.</ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button>Back to home</Button>
            </ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal>
        <ModalTrigger>
          <Button variant="outline">Show payment received</Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader result="success">
            <ModalTitle>Payment received</ModalTitle>
            <ModalDescription>RWF 2,184,000 for November 2026. We sent the receipt to your phone.</ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button>Done</Button>
            </ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal>
        <ModalTrigger>
          <Button variant="outline">Show claim sent with a gap</Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader result="warning">
            <ModalTitle>Claim sent, one document missing</ModalTitle>
            <ModalDescription>We will start checking it now. Add the birth certificate within 30 days, or we close the claim.</ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button variant="outline">Later</Button>
            </ModalClose>
            <Button>Add document</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal>
        <ModalTrigger>
          <Button variant="outline">Show payment failed</Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader result="error">
            <ModalTitle>Payment not made</ModalTitle>
            <ModalDescription>No money was taken. Check the mobile money number, or pay by bank transfer.</ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button>Check the number</Button>
            </ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
