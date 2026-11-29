"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { CardSelectable } from "@/registry/ui/card";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/registry/ui/modal";
import { PageHeader } from "@/registry/ui/page-header";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { Textarea } from "@/registry/ui/textarea";

const ROWS = [
  { field: "Name", a: "Niyonsaba Jean Paul", b: "Niyonsaba Jean-Paul" },
  { field: "Date of birth", a: "14 March 1985", b: "14 March 1985" },
  { field: "National ID", a: "1 1985 8 0034567 0 21", b: "1 1985 8 0034567 0 21" },
  { field: "Phone", a: "+250 788 301 442", b: "+250 722 118 905" },
  { field: "Employer", a: "Umucyo Builders Ltd", b: "Kigali Cement Works" },
  { field: "Months of contributions", a: "84", b: "19" },
];

/* L4 Review and decide, comparing: two records side by side in one Table, each row saying whether the
   values are the same or differ (a word with its icon), then the choice as selectable cards, a
   reason, and the decision in the sticky footer. Merging asks in a Modal what moves and that it
   cannot be undone. "Not the same person" always works. */
export function DuplicateMember() {
  const [keep, setKeep] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [confirming, setConfirming] = React.useState(false);
  const [merged, setMerged] = React.useState(false);
  const differ = ROWS.filter((r) => r.a !== r.b).length;

  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        titleAs="h2"
        backHref="#queue"
        backLabel="Possible duplicates"
        icon="profile-2user"
        title="Possible duplicate member"
        badge={<Badge size="md" variant={merged ? "success" : "warning"} showIcon>{merged ? "Merged" : "To resolve"}</Badge>}
        meta={["Match on National ID", "Found 26 Nov 2026"]}
      />
      <Alert variant="info" title="Two records share one National ID">
        Compare them and choose the record to keep. The other record&apos;s contributions move to it.
      </Alert>
      <Table>
        <TableCaption>Compare the two records</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Detail</TableHead>
            <TableHead>Record 10233419K (2019)</TableHead>
            <TableHead>Record 10577102F (2024)</TableHead>
            <TableHead>Compared</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((r) => (
            <TableRow key={r.field}>
              <TableCell primary>{r.field}</TableCell>
              <TableCell>{r.a}</TableCell>
              <TableCell>{r.b}</TableCell>
              <TableCell>
                {r.a === r.b ? <Badge variant="neutral" showIcon>Same</Badge> : <Badge variant="warning" showIcon>Differs</Badge>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <form
        noValidate
        className="flex flex-col gap-24"
        onSubmit={(e) => {
          e.preventDefault();
          if (!keep) setError("Choose the record to keep");
          else setConfirming(true);
        }}
      >
        <RadioGroup legend="Which record do we keep?" required value={keep} onValueChange={(v) => { setKeep(v); setError(undefined); }} error={error}>
          <div className="grid gap-12 sm:grid-cols-2">
            <CardSelectable>
              <Radio value="10233419K" label="Keep 10233419K" description="Opened in 2019, 84 months of contributions, used for the open injury claim." />
            </CardSelectable>
            <CardSelectable>
              <Radio value="10577102F" label="Keep 10577102F" description="Opened in 2024 by Kigali Cement Works, 19 months of contributions." />
            </CardSelectable>
          </div>
        </RadioGroup>
        <Textarea label="Why" hint="Goes in the member's history." rows={2} characterLimit={300} defaultValue="Same person: National ID and date of birth match; the 2024 employer registered him again." />
        <ActionFooter position="sticky" start={<p id="rc-count" role="status" className="m-0 text-caption-medium text-secondary">{merged ? "Records merged" : `${differ} of ${ROWS.length} details differ`}</p>}>
          <Button type="button" variant="outline" disabled={merged}>Not the same person</Button>
          <Button type="submit" disabled={merged} aria-describedby="rc-count">Merge records</Button>
        </ActionFooter>
      </form>

      <Modal open={confirming} onOpenChange={setConfirming}>
        <ModalContent size="md">
          <ModalHeader icon="profile-2user">
            <ModalTitle>{`Merge into ${keep}?`}</ModalTitle>
            <ModalDescription>{`Contributions, claims and documents move to ${keep}. The other record closes. This cannot be undone.`}</ModalDescription>
          </ModalHeader>
          <ModalBody>
            <p className="m-0 text-content-regular text-primary">Niyonsaba Jean Paul gets an SMS with his one RSSB number.</p>
          </ModalBody>
          <ModalFooter>
            <ModalClose>
              <Button type="button" variant="outline">Cancel</Button>
            </ModalClose>
            <Button
              onClick={() => {
                setMerged(true);
                setConfirming(false);
              }}
            >
              Merge records
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
