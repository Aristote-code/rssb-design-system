"use client";

import { Button } from "@/registry/ui/button";
import { DocumentViewer, type DocumentViewerPage } from "@/registry/ui/document-viewer";
import { Modal, ModalBody, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const MONTHS = [
  ["January 2026", "Umucyo Builders Ltd", "34,500"],
  ["February 2026", "Umucyo Builders Ltd", "34,500"],
  ["March 2026", "Umucyo Builders Ltd", "34,500"],
  ["April 2026", "Umucyo Builders Ltd", "34,500"],
  ["May 2026", "Umucyo Builders Ltd", "36,000"],
  ["June 2026", "Umucyo Builders Ltd", "36,000"],
  ["July 2026", "Umucyo Builders Ltd", "36,000"],
  ["August 2026", "Umucyo Builders Ltd", "36,000"],
  ["September 2026", "Umucyo Builders Ltd", "36,000"],
  ["October 2026", "Umucyo Builders Ltd", "36,000"],
];

/* The statement's pages as React content (a product passes its server-rendered page images, or
   pages rendered by pdf.js). The DocumentViewer lays each out at 640 and scales it. */
function StatementPage({ page }: { page: number }) {
  const rows = page === 1 ? MONTHS.slice(0, 6) : MONTHS.slice(6);
  return (
    <div className="flex min-h-[calc(var(--rssb-dialog-lg-width)*1.414)] flex-col gap-24 p-48 text-caption-regular text-primary">
      <div className="flex items-start justify-between gap-16">
        <div className="flex flex-col gap-4">
          <span className="text-feature-bold">Rwanda Social Security Board</span>
          <span className="text-secondary">Contribution statement</span>
        </div>
        <span className="text-secondary">Page {page} of 2</span>
      </div>
      {page === 1 ? (
        <div className="grid grid-cols-2 gap-12">
          <div className="flex flex-col gap-4">
            <span className="text-secondary">Member</span>
            <span className="text-caption-medium">Uwase Mutoni, RSSB-1048 2291</span>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-secondary">Period</span>
            <span className="text-caption-medium">1 January to 31 October 2026</span>
          </div>
        </div>
      ) : null}
      <div className="flex flex-col">
        <div className="grid grid-cols-3 gap-12 border-b border-default py-8 text-caption-medium text-secondary">
          <span>Month</span>
          <span>Employer</span>
          <span className="text-end">Contribution (RWF)</span>
        </div>
        {rows.map(([month, employer, amount]) => (
          <div key={month} className="grid grid-cols-3 gap-12 border-b border-default py-8">
            <span>{month}</span>
            <span>{employer}</span>
            <span className="text-end tabular-nums">{amount}</span>
          </div>
        ))}
        {page === 2 ? (
          <div className="grid grid-cols-3 gap-12 py-8 text-caption-bold">
            <span>Total</span>
            <span />
            <span className="text-end tabular-nums">354,000</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const PAGES: DocumentViewerPage[] = [{ content: <StatementPage page={1} /> }, { content: <StatementPage page={2} /> }];

export function PreviewStatement() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="eye">
          Preview statement
        </Button>
      </ModalTrigger>
      <ModalContent size="xl" align="start">
        <ModalHeader>
          <ModalTitle>Contribution statement, October 2026</ModalTitle>
          <ModalDescription>PDF, 2 pages, 184 KB</ModalDescription>
        </ModalHeader>
        <ModalBody>
          {/* Pages and zoom in the viewer's toolbar; Print and Download in the footer. */}
          <DocumentViewer label="Contribution statement, October 2026" pages={PAGES} thumbnails={false} />
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" leadingIcon="printer" onClick={() => window.print()}>
            Print
          </Button>
          <Button asChild leadingIcon="document-download">
            <a href="#statement-2026-10.pdf" download="rssb-statement-2026-10.pdf">
              Download PDF
            </a>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
