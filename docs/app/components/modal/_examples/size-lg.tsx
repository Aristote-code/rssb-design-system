"use client";

import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const LINES = [
  ["Employees declared", "5"],
  ["Gross salaries", "2,450,000 RWF"],
  ["Pension (6%)", "147,000 RWF"],
  ["Occupational hazards (2%)", "49,000 RWF"],
  ["Maternity leave (0.6%)", "14,700 RWF"],
  ["Medical scheme (7.5%)", "183,750 RWF"],
];

export function ReviewDeclaration() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="clipboard-text">
          Review declaration
        </Button>
      </ModalTrigger>
      <ModalContent size="lg">
        <ModalHeader icon="document-text">
          <ModalTitle>Declaration for October 2026</ModalTitle>
          <ModalDescription>Kigali Heights Ltd, employer number 102 334 871</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Card variant="subtle" padding="md">
          <dl className="m-0 flex flex-col">
            {LINES.map(([term, value]) => (
              <div key={term} className="flex flex-wrap justify-between gap-8 border-b border-default py-12">
                <dt className="text-caption-regular text-secondary">{term}</dt>
                <dd className="m-0 text-caption-medium text-primary tabular-nums">{value}</dd>
              </div>
            ))}
            <div className="flex flex-wrap justify-between gap-8 pt-12">
              <dt className="text-content-bold text-primary">Total to pay</dt>
              <dd className="m-0 text-content-bold text-primary tabular-nums">394,450 RWF</dd>
            </div>
          </dl>
          </Card>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Edit declaration</Button>
          </ModalClose>
          <ModalClose>
            <Button>Submit declaration</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
