"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { DocumentItem } from "@/registry/ui/document-item";
import { DocumentViewer } from "@/registry/ui/document-viewer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/registry/ui/drawer";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/registry/ui/modal";
import { PageHeader } from "@/registry/ui/page-header";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { SectionNav } from "@/registry/ui/section-nav";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { Textarea } from "@/registry/ui/textarea";
import { Timeline, TimelineItem } from "@/registry/ui/timeline";

type Review = "accepted" | "new-copy";
const DOCUMENTS = [
  { id: "accident-report", name: "accident-report.pdf", meta: "PDF, 0.8 MB", date: "13 Oct 2026", from: "Umucyo Builders Ltd, 13 October 2026" },
  { id: "medical-certificate", name: "medical-certificate.pdf", meta: "PDF, 1.2 MB", date: "30 Oct 2026", from: "CHUK, 30 October 2026" },
  { id: "payslips", name: "payslips-aug-sep.pdf", meta: "PDF, 2.1 MB", date: "2 Nov 2026", from: "Umucyo Builders Ltd, 2 November 2026" },
];

/* L4 Review and decide, maker-checker: what the maker changed first, the case read-only, each
   document reviewed in a Drawer (the case stays in view), the decision log, then the decision in a
   Modal opened from the sticky footer. Approve waits for every document, with the reason beside it. */
export function InjuryClaimReview() {
  const [reviews, setReviews] = React.useState<Record<string, Review>>({ "accident-report": "accepted" });
  const [open, setOpen] = React.useState<string | null>(null);
  const [choice, setChoice] = React.useState<Review>("accepted");
  const [deciding, setDeciding] = React.useState(false);
  const [approved, setApproved] = React.useState(false);
  const done = DOCUMENTS.filter((d) => reviews[d.id]).length;
  const ready = done === DOCUMENTS.length;
  const doc = DOCUMENTS.find((d) => d.id === open);

  return (
    <>
      <PageHeader
        icon="health"
        title="Occupational injury claim"
        badge={<Badge size="md" variant={approved ? "success" : "primary"} showIcon>{approved ? "Approved" : "In review"}</Badge>}
        meta={["Case OH-2026-0412", "Niyonsaba Jean Paul, RSSB number 10233419K"]}
        actions={
          /* Choosing a person: each officer is a row with their avatar, name and role. */
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" trailingIcon="chevron-down">Reassign</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Reassign to</DropdownMenuLabel>
                <DropdownMenuItem avatar={{ name: "Mukamana Alice" }} description="Senior claims officer">Mukamana Alice</DropdownMenuItem>
                <DropdownMenuItem avatar={{ name: "Habineza Patrick" }} description="Claims officer">Habineza Patrick</DropdownMenuItem>
                <DropdownMenuItem avatar={{ name: "Uwera Claudine" }} description="Medical adviser">Uwera Claudine</DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
      <Alert variant="info" title="Prepared by Ingabire Diane on 26 Nov 2026">
        Check what changed, review each document, then approve or send it back.
      </Alert>
      <div className="grid grid-cols-[auto_1fr] gap-24">
        <SectionNav
          title="Case sections"
          label="Case sections"
          layout="vertical"
          items={[
            { id: "rv-changes", label: "What changed", icon: "edit", count: 2 },
            { id: "rv-summary", label: "Case summary", icon: "document-text" },
            { id: "rv-documents", label: "Documents", icon: "document-copy", count: DOCUMENTS.length - done },
            { id: "rv-log", label: "Decision log", icon: "clock" },
          ]}
          className="sticky top-24 w-sidenav-width self-start"
        />
        <div className="flex flex-col gap-32">
          <section id="rv-changes" aria-labelledby="rv-changes-title" className="flex flex-col gap-12">
            <h2 id="rv-changes-title" className="m-0 text-highlight-medium text-primary">What changed</h2>
            <Table>
              <TableCaption visuallyHidden>Changes the maker made to the case</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Field</TableHead>
                  <TableHead align="end">Before (RWF)</TableHead>
                  <TableHead align="end">After (RWF)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell primary>Monthly salary</TableCell>
                  <TableCell align="end">650,000</TableCell>
                  <TableCell align="end">720,000</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell primary>Daily allowance</TableCell>
                  <TableCell align="end">16,250</TableCell>
                  <TableCell align="end">18,000</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </section>
          <section id="rv-summary" aria-labelledby="rv-summary-title" className="flex flex-col gap-12">
            <h2 id="rv-summary-title" className="m-0 text-highlight-medium text-primary">Case summary</h2>
            <DescriptionList columns={2} aria-label="Case summary">
              <DescriptionItem label="Accident" date="2026-10-12" />
              <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
              <DescriptionItem label="Injury">Broken left wrist, fall from scaffolding</DescriptionItem>
              <DescriptionItem label="Days off work">42</DescriptionItem>
            </DescriptionList>
          </section>
          <section id="rv-documents" aria-labelledby="rv-documents-title" className="flex flex-col gap-12">
            <h2 id="rv-documents-title" className="m-0 text-highlight-medium text-primary">Documents</h2>
            <ul role="list" className="m-0 flex list-none flex-col gap-8 p-0">
              {DOCUMENTS.map((d) => (
                <li key={d.id}>
                  <DocumentItem
                    name={d.name}
                    fileSize={d.meta}
                    date={d.date}
                    status={reviews[d.id] === "accepted" ? "reviewed" : reviews[d.id] === "new-copy" ? "rejected" : "to-review"}
                    note={reviews[d.id] === "new-copy" ? "A new copy was asked for: the page is not readable." : undefined}
                    text={{ view: "Review" }}
                    onView={() => {
                      setChoice(reviews[d.id] ?? "accepted");
                      setOpen(d.id);
                    }}
                  />
                </li>
              ))}
            </ul>
          </section>
          <section id="rv-log" aria-labelledby="rv-log-title" className="flex flex-col gap-12">
            <h2 id="rv-log-title" className="m-0 text-highlight-medium text-primary">Decision log</h2>
            <Timeline size="sm" aria-label="Decision log">
              {approved && <TimelineItem status="complete" tone="success" icon="tick-circle" title="Approved by Mugisha Patrick" time="Now" />}
              <TimelineItem status="complete" title="Sent for approval by Ingabire Diane" time="26 Nov 2026" dateTime="2026-11-26" />
              <TimelineItem status="complete" title="Salary corrected from the payslips" time="26 Nov 2026" dateTime="2026-11-26" />
              <TimelineItem status="complete" title="Claim received from Umucyo Builders Ltd" time="14 Oct 2026" dateTime="2026-10-14" />
            </Timeline>
          </section>
        </div>
      </div>
      <ActionFooter position="sticky" start={<p id="rv-count" role="status" className="m-0 text-caption-medium text-secondary">{approved ? "Decision recorded" : `${done} of ${DOCUMENTS.length} documents reviewed`}</p>}>
        <Button variant="outline" disabled={approved}>Request changes</Button>
        <Button disabled={!ready || approved} aria-describedby="rv-count" onClick={() => setDeciding(true)}>
          Approve
        </Button>
      </ActionFooter>

      <Drawer open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DrawerContent size="lg">
          <form
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              if (doc) setReviews((r) => ({ ...r, [doc.id]: choice }));
              setOpen(null);
            }}
          >
            <DrawerHeader icon="document-text">
              <DrawerTitle>{doc?.name}</DrawerTitle>
              <DrawerDescription>{doc?.from}. The case stays open behind this panel.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <div className="flex flex-col gap-24">
                <DocumentViewer
                  label={doc?.name ?? "Document"}
                  thumbnails={false}
                  pages={[{ content: <p className="m-0 p-32 text-content-regular text-primary">{doc?.from}</p> }]}
                />
                <RadioGroup legend="Is this document acceptable?" required value={choice} onValueChange={(v) => setChoice(v as Review)}>
                  <Radio value="accepted" label="Accept" />
                  <Radio value="new-copy" label="Ask for a new copy" />
                </RadioGroup>
              </div>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose>
                <Button type="button" variant="outline">Cancel</Button>
              </DrawerClose>
              <Button type="submit">Save review</Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      <Modal open={deciding} onOpenChange={setDeciding}>
        <ModalContent size="md">
          <form
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              setApproved(true);
              setDeciding(false);
            }}
          >
            <ModalHeader icon="tick-circle" iconTone="success">
              <ModalTitle>Approve claim OH-2026-0412?</ModalTitle>
              <ModalDescription>Niyonsaba Jean Paul gets an SMS. The first payment of 756,000 RWF goes out on 5 December.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <Textarea label="Note for the decision log" hint="Officers see it on the case." rows={3} characterLimit={500} />
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline">Cancel</Button>
              </ModalClose>
              <Button type="submit">Approve claim</Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </>
  );
}
