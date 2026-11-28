"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Textarea } from "@/registry/ui/textarea";

export function ClaimNote() {
  const [open, setOpen] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [confirming, setConfirming] = React.useState(false);

  function reset(next: boolean) {
    setOpen(next);
    setNote("");
    setConfirming(false);
  }

  return (
    <Modal open={open} onOpenChange={reset}>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="message-text">
          Add a note
        </Button>
      </ModalTrigger>
      <ModalContent
        role={confirming ? "alertdialog" : "dialog"}
        onEscapeKeyDown={(event) => {
          // A note with words in it asks before it is thrown away.
          if (!confirming && note.trim()) {
            event.preventDefault();
            setConfirming(true);
          }
        }}
      >
        {confirming ? (
          <>
            <ModalHeader icon="trash" iconTone="error">
              <ModalTitle>Discard your note?</ModalTitle>
              <ModalDescription>The note you wrote for claim CLM-2026-0142 will not be saved.</ModalDescription>
            </ModalHeader>
            <ModalFooter>
              <Button variant="outline" onClick={() => setConfirming(false)}>
                Keep writing
              </Button>
              <Button variant="destructive-confirm" onClick={() => reset(false)}>
                Discard note
              </Button>
            </ModalFooter>
          </>
        ) : (
          <>
            <ModalHeader icon="message-text">
              <ModalTitle>Add a note to claim CLM-2026-0142</ModalTitle>
            </ModalHeader>
            <ModalBody>
              <Textarea label="Note" hint="Only RSSB staff can read it" value={note} onChange={(e) => setNote(e.target.value)} rows={4} />
            </ModalBody>
            <ModalFooter>
              <Button
                variant="outline"
                onClick={() => {
                  if (note.trim()) setConfirming(true);
                  else reset(false);
                }}
              >
                Cancel
              </Button>
              <ModalClose>
                <Button>Save note</Button>
              </ModalClose>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
