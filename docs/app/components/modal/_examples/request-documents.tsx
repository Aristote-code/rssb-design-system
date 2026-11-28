"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Textarea } from "@/registry/ui/textarea";

const DOCUMENTS = [
  ["medical-report", "Medical report", "Signed by the treating doctor"],
  ["invoice", "Itemised invoice", "From the health facility, with the stamp"],
  ["accident-report", "Accident report", "Filled in by the employer within 8 days"],
  ["id", "Copy of national ID", null],
  ["police", "Police report", "Only for a road accident"],
] as const;

export function RequestDocuments() {
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [error, setError] = React.useState<string>();
  const [sent, setSent] = React.useState(0);

  const reset = (next: boolean) => {
    setOpen(next);
    setPicked([]);
    setError(undefined);
  };

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={reset}>
        <ModalTrigger>
          <Button variant="outline" leadingIcon="document-text">
            Request documents
          </Button>
        </ModalTrigger>
        <ModalContent size="md">
          <form
            noValidate
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              if (!picked.length) return setError("Select at least one document to request");
              setSent(picked.length);
              reset(false);
            }}
          >
            <ModalHeader icon="document-text">
              <ModalTitle>Request more documents</ModalTitle>
              <ModalDescription>The claim waits until Uwase Mutoni sends them. We remind her by SMS after 7 days.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-24">
                <CheckboxGroup
                  legend="Documents to send"
                  hint="Select all that apply"
                  required
                  value={picked}
                  onValueChange={(v) => {
                    setPicked(v);
                    setError(undefined);
                  }}
                  error={error}
                >
                  {DOCUMENTS.map(([value, label, description]) => (
                    <Checkbox key={value} value={value} label={label} description={description ?? undefined} />
                  ))}
                </CheckboxGroup>
                <Textarea
                  label="Message to the member"
                  hint="Sent with the list by SMS and in her account"
                  rows={3}
                  characterLimit={300}
                  countThreshold={0.75}
                  defaultValue="Please send the documents below so we can finish checking your claim."
                />
              </div>
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit">{picked.length ? `Request ${picked.length} document${picked.length === 1 ? "" : "s"}` : "Send request"}</Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {sent ? `Request for ${sent} document${sent === 1 ? "" : "s"} sent to Uwase Mutoni.` : ""}
      </p>
    </div>
  );
}
