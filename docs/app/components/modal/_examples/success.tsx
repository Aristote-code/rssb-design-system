"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { ToastProvider, useToast } from "@/registry/ui/toast";

const REFERENCE = "CL-2026-0412";

function ClaimSubmittedModal() {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(REFERENCE);
    } catch {
      // Clipboard blocked (an iframe, an old browser): the reference stays on screen to write down.
    }
    setCopied(true);
    toast({ variant: "success", title: "Copied", id: "copied" });
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="tick-circle">
          Show claim submitted
        </Button>
      </ModalTrigger>
      <ModalContent>
        {/* Done is green; the main button stays primary. */}
        <ModalHeader icon="tick-circle" iconTone="success">
          <ModalTitle>Claim submitted</ModalTitle>
          <ModalDescription>We will send an SMS when an officer has reviewed it, usually within 5 working days.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Card variant="subtle" padding="md">
            <div className="flex items-center justify-between gap-12">
              <div className="flex min-w-0 flex-col gap-4">
                <span className="text-caption-regular text-secondary">Claim reference</span>
                <span className="text-feature-bold text-primary tabular-nums">{REFERENCE}</span>
              </div>
              <Button variant="outline" size="sm" leadingIcon={copied ? "tick-circle" : "copy"} onClick={copy} aria-label={`Copy claim reference ${REFERENCE}`}>
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </Card>
          {/* The toast is outside the modal, which hides the page from screen readers: say it here too. */}
          <span role="status" className="sr-only">
            {copied ? `Claim reference ${REFERENCE} copied` : ""}
          </span>
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" leadingIcon="search-normal">
            Track claim
          </Button>
          <ModalClose>
            <Button>Done</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function ClaimSubmitted() {
  return (
    <ToastProvider>
      <ClaimSubmittedModal />
    </ToastProvider>
  );
}
