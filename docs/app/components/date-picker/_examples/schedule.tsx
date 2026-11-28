"use client";

import * as React from "react";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { Calendar, TimeSlotGroup, formatDate, type TimeSlot } from "@/registry/ui/date-picker";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const slots: TimeSlot[] = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00"].map((v, i) => ({ value: v, label: v, unavailable: i === 2 }));
const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

export function ScheduleAppointment() {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string>();
  const [booked, setBooked] = React.useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!date) return setError("Choose a date for the appointment");
    if (!time) return setError("Choose a time for the appointment");
    setBooked(`Appointment booked for ${formatDate(date)} at ${time}`);
    setOpen(false);
  }

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={(next) => { setOpen(next); if (next) { setDate(null); setTime(null); setError(undefined); } }}>
        <ModalTrigger>
          <Button variant="outline" leadingIcon="calendar-add">Schedule appointment</Button>
        </ModalTrigger>
        <ModalContent size="lg">
          <form noValidate onSubmit={submit} className="contents">
            <ModalHeader icon="calendar-tick">
              <ModalTitle>Schedule appointment</ModalTitle>
              <ModalDescription>Medical assessment with Dr Mukamana Alice, 30 minutes.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-16">
                {error ? <Alert variant="error" title={error} /> : null}
                <div className="flex flex-col gap-24 sm:flex-row">
                  <Calendar label="Appointment date" value={date} onChange={(d) => { setDate(d); setTime(null); setError(undefined); }} min={new Date()} isDateUnavailable={weekend} showToday={false} />
                  <div className="min-w-0 flex-1">
                    {date ? (
                      <TimeSlotGroup legend={`Time on ${formatDate(date)}`} required slots={slots} value={time} onChange={(v) => { setTime(v); setError(undefined); }} />
                    ) : (
                      <p className="m-0 text-caption-regular text-secondary">Choose a date to see the times.</p>
                    )}
                  </div>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline">Cancel</Button>
              </ModalClose>
              <Button type="submit">Book appointment</Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">{booked}</p>
    </div>
  );
}
