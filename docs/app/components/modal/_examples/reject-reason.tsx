"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary } from "@/registry/ui/error-summary";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Select, SelectItem } from "@/registry/ui/select";
import { Textarea } from "@/registry/ui/textarea";

const REASONS = [
  ["not-covered", "Treatment is not covered by the scheme"],
  ["missing-documents", "Documents are missing or unreadable"],
  ["not-eligible", "Member was not eligible on the date of treatment"],
  ["duplicate", "Claim was already paid"],
  ["other", "Another reason"],
];
const LIMIT = 500;

export function RejectClaim() {
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [note, setNote] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const [rejected, setRejected] = React.useState(false);
  const summary = useErrorSummary();

  // The member reads the note, so it is required with "Another reason" and never longer than the limit.
  const errors = {
    reason: !reason ? "Select why the claim is rejected" : undefined,
    note: reason === "other" && !note.trim() ? "Write the reason for the member" : note.length > LIMIT ? `Note to the member must be ${LIMIT} characters or less` : undefined,
  };
  const list = [
    errors.reason && { message: errors.reason, target: "reject-reason" },
    errors.note && { message: errors.note, target: "reject-note" },
  ].filter(Boolean) as { message: string; target: string }[];

  const reset = (next: boolean) => {
    setOpen(next);
    setReason("");
    setNote("");
    setSubmitted(false);
  };

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={reset}>
        <ModalTrigger>
          <Button variant="destructive" leadingIcon="close-circle">
            Reject claim
          </Button>
        </ModalTrigger>
        <ModalContent size="md">
          <form
            noValidate
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
              if (list.length) return summary.focus();
              setRejected(true);
              reset(false);
            }}
          >
            <ModalHeader icon="close-circle" iconTone="error">
              <ModalTitle>Reject claim CL-2026-0412?</ModalTitle>
              <ModalDescription>Uwase Mutoni gets an SMS with the reason and can appeal within 30 days.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-24">
                {submitted && list.length ? <ErrorSummary ref={summary.ref} headingLevel={3} errors={list} /> : null}
                <Select
                  id="reject-reason"
                  label="Reason"
                  placeholder="Select a reason"
                  required
                  value={reason}
                  onValueChange={setReason}
                  error={submitted ? errors.reason : undefined}
                >
                  {REASONS.map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </Select>
                <Textarea
                  id="reject-note"
                  label="Note to the member"
                  hint="Say what they can do next, such as which document to send"
                  required={reason === "other"}
                  rows={4}
                  characterLimit={LIMIT}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  error={submitted ? errors.note : undefined}
                />
              </div>
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit" variant="destructive-confirm">
                Reject claim
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {rejected ? "Claim CL-2026-0412 rejected. The member was told why." : ""}
      </p>
    </div>
  );
}
