"use client";

import { Badge } from "@/registry/ui/badge";
import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Button } from "@/registry/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const MEMBER = [
  ["Member ID", "RSSB-1048 2291"],
  ["National ID", "1 1990 8 0012345 6 78"],
  ["Employer", "Kigali Heights Ltd"],
  ["Scheme", "Community-based health insurance"],
];

export function CreateVoucher() {
  return (
    <Modal>
      <ModalTrigger>
        <Button leadingIcon="receipt-add">Create voucher</Button>
      </ModalTrigger>
      <ModalContent size="md">
        <ModalHeader icon="receipt-add">
          <ModalTitle>Create voucher</ModalTitle>
          <ModalDescription>Check the member before you create their medical voucher.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          {/* The details sit in a subtle inset panel, as a summary the person reads before acting. */}
          <Card variant="subtle" padding="md">
            <div className="flex flex-col gap-16">
              <div className="flex flex-wrap items-center gap-8">
                <span className="text-content-bold text-primary">Mugisha Eric</span>
                <Badge variant="success">Eligible</Badge>
              </div>
              <DescriptionList columns={2}>
                {MEMBER.map(([term, value]) => (
                  <DescriptionItem key={term} label={term}>
                    {value}
                  </DescriptionItem>
                ))}
              </DescriptionList>
            </div>
          </Card>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Cancel</Button>
          </ModalClose>
          <ModalClose>
            <Button>Create voucher</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
