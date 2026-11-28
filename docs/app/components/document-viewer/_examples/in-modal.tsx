"use client";

import { Button } from "@/registry/ui/button";
import { DocumentViewer } from "@/registry/ui/document-viewer";
import { Modal, ModalBody, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { statementPages } from "./statement-pages";

/* Document preview: the viewer in a Modal xl; Print and Download in the footer. */
export function PreviewInModal() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="eye">
          Preview statement
        </Button>
      </ModalTrigger>
      <ModalContent size="xl" align="start">
        <ModalHeader>
          <ModalTitle>Pension contribution statement 2026</ModalTitle>
          <ModalDescription>PDF, 3 pages, 184 KB</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <DocumentViewer label="Pension contribution statement 2026" pages={statementPages} thumbnails={false} />
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" leadingIcon="printer" onClick={() => window.print()}>
            Print
          </Button>
          <Button asChild leadingIcon="document-download">
            <a href="#statement-2026.pdf" download="rssb-statement-2026.pdf">
              Download PDF
            </a>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
