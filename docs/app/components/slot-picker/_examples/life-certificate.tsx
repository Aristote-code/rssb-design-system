"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { SlotPicker, type SlotPickerValue } from "@/registry/ui/slot-picker";
import { sampleSlots, useTomorrow, weekend } from "./slots";

export function LifeCertificateVisit() {
  const min = useTomorrow();
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  const [error, setError] = React.useState<string>();
  const [booked, setBooked] = React.useState("");
  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={(next) => { setOpen(next); if (next) { setValue({ date: null, time: null }); setError(undefined); } }}>
        <ModalTrigger>
          <Button variant="outline" leadingIcon="calendar-add">Book a visit</Button>
        </ModalTrigger>
        <ModalContent size="lg">
          <form
            noValidate
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              const problem = !value.date ? "Choose a date for your visit" : !value.time ? "Choose a time for your visit" : undefined;
              setError(problem);
              if (!problem) {
                setBooked(`Visit booked at ${value.time}`);
                setOpen(false);
              }
            }}
          >
            <ModalHeader icon="calendar-tick">
              <ModalTitle>Book a life certificate visit</ModalTitle>
              <ModalDescription>At the RSSB branch in Huye, 15 minutes.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <SlotPicker legend="When can you come?" required getSlots={sampleSlots} min={min} isDateUnavailable={weekend} value={value} onChange={(v) => { setValue(v); setError(undefined); }} error={error} />
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline">Cancel</Button>
              </ModalClose>
              <Button type="submit">Book visit</Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">{booked}</p>
    </div>
  );
}
