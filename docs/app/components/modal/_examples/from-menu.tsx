"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/registry/ui/modal";

export function ClaimRowDelete() {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [deleted, setDeleted] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-12">
      <div className="flex items-center gap-16 rounded-lg border border-default bg-surface px-16 py-8">
        <span className="text-caption-medium text-primary">{deleted ? "Claim CLM-2026-0142 deleted" : "Claim CLM-2026-0142"}</span>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" iconOnly aria-label="More actions for claim CLM-2026-0142" disabled={deleted}>
              <Icon name="more" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem leadingIcon="eye">View claim</DropdownMenuItem>
            <DropdownMenuItem leadingIcon="document-download">Download receipt</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={() => setConfirmOpen(true)}>
              Delete claim
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Modal open={confirmOpen} onOpenChange={setConfirmOpen}>
        <ModalContent role="alertdialog">
          <ModalHeader icon="trash" iconTone="error">
            <ModalTitle>Delete claim CLM-2026-0142?</ModalTitle>
            <ModalDescription>The claim and its documents will be deleted. You cannot undo this.</ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button variant="outline">Keep claim</Button>
            </ModalClose>
            <ModalClose>
              <Button variant="destructive-confirm" onClick={() => setDeleted(true)}>
                Delete claim
              </Button>
            </ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
