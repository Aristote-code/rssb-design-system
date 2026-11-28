"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

export function DeleteDrafts({ count = 12 }: { count?: number }) {
  const noun = count === 1 ? "draft" : "drafts";
  const [deleted, setDeleted] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-12">
      <Modal>
        <ModalTrigger>
          <Button variant="destructive" leadingIcon="trash">
            Delete {count} {noun}
          </Button>
        </ModalTrigger>
        <ModalContent role="alertdialog">
          {/* The count is in the title and in the button, so nobody deletes more than they meant to. */}
          <ModalHeader icon="trash" iconTone="error">
            <ModalTitle>
              Delete {count} {noun}?
            </ModalTitle>
            <ModalDescription>
              The {count} draft declarations you selected will be deleted. Submitted declarations are not affected. You cannot undo this.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button variant="outline">Keep {noun}</Button>
            </ModalClose>
            <ModalClose>
              <Button variant="destructive-confirm" onClick={() => setDeleted(count)}>
                Delete {count} {noun}
              </Button>
            </ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {deleted ? `${deleted} drafts deleted.` : ""}
      </p>
    </div>
  );
}
