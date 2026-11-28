"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Select, SelectItem } from "@/registry/ui/select";

export function DownloadStatement() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="document-download">
          Download statement
        </Button>
      </ModalTrigger>
      <ModalContent size="sm">
        <ModalHeader icon="document-download">
          <ModalTitle>Download statement</ModalTitle>
          <ModalDescription>A PDF of every contribution paid for you in one year.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Select label="Year" name="statementYear" defaultValue="2026" required>
            <SelectItem value="2026">2026</SelectItem>
            <SelectItem value="2025">2025</SelectItem>
            <SelectItem value="2024">2024</SelectItem>
            <SelectItem value="2023">2023</SelectItem>
          </Select>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Cancel</Button>
          </ModalClose>
          <ModalClose>
            <Button leadingIcon="document-download">Download statement</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
