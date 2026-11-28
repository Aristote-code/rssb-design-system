"use client";

import { Avatar } from "@/registry/ui/avatar";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function ConfirmDependant() {
  return (
    <Modal>
      <ModalTrigger>
        <Button leadingIcon="user-add">Add dependant</Button>
      </ModalTrigger>
      <ModalContent size="md">
        <ModalHeader icon="user-add">
          <ModalTitle>Add Ishimwe Grace as your dependant?</ModalTitle>
          <ModalDescription>She will be covered by your medical scheme from 1 December 2026.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          {/* The person sits in the inset panel: who they are, then the details to check. */}
          <Card variant="subtle" padding="md">
            <div className="flex flex-col gap-16">
              <div className="flex items-center gap-12">
                <Avatar size="md" name="Ishimwe Grace" decorative />
                <div className="flex min-w-0 flex-col">
                  <span className="text-content-bold text-primary">Ishimwe Grace</span>
                  <span className="text-caption-regular text-secondary">Daughter</span>
                </div>
              </div>
              <DescriptionList columns={2}>
                <DescriptionItem label="Date of birth">14 March 2019</DescriptionItem>
                <DescriptionItem label="Birth certificate">BC-2019-0314-7781</DescriptionItem>
              </DescriptionList>
            </div>
          </Card>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Check details</Button>
          </ModalClose>
          <ModalClose>
            <Button>Add dependant</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
