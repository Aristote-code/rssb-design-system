"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CardSelectable } from "@/registry/ui/card";
import { DateRangePicker, type DateRange } from "@/registry/ui/date-picker";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { Switch } from "@/registry/ui/switch";

const FORMATS = [
  ["pdf", "PDF", "To print or send"],
  ["csv", "CSV", "For any spreadsheet"],
  ["xlsx", "Excel", "With totals per month"],
] as const;

export function ExportContributions() {
  const [open, setOpen] = React.useState(false);
  const [range, setRange] = React.useState<DateRange>({ start: new Date(2026, 0, 1), end: new Date(2026, 9, 31) });
  const [error, setError] = React.useState<string>();
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={setOpen}>
        <ModalTrigger>
          <Button variant="outline" leadingIcon="document-download">
            Export contributions
          </Button>
        </ModalTrigger>
        <ModalContent size="md" dismissible={!busy}>
          <form
            noValidate
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              if (!range.start || !range.end) return setError("Enter the first and last day of the period");
              const format = new FormData(e.currentTarget).get("format");
              setBusy(true);
              window.setTimeout(() => {
                setBusy(false);
                setOpen(false);
                setDone(`contributions-2026.${format}`);
              }, 1000);
            }}
          >
            <ModalHeader icon="document-download">
              <ModalTitle>Export contributions</ModalTitle>
              <ModalDescription>Every contribution paid for your employees in the period you choose.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-24">
                <RadioGroup legend="Format" name="format" defaultValue="pdf" hideNecessity>
                  <div className="grid gap-12 sm:grid-cols-3">
                    {FORMATS.map(([value, label, description]) => (
                      <CardSelectable key={value}>
                        <Radio value={value} label={label} description={description} />
                      </CardSelectable>
                    ))}
                  </div>
                </RadioGroup>
                <DateRangePicker
                  legend="Period"
                  required
                  value={range}
                  onChange={(r) => {
                    setRange(r);
                    setError(undefined);
                  }}
                  error={error}
                  max={new Date(2026, 10, 30)}
                  names={{ start: "from", end: "to" }}
                />
                <div className="flex flex-col gap-8">
                  <Switch name="employees" label="A row per employee" description="Leave off for one total per month" defaultChecked labelPosition="start" />
                  <Switch name="unpaid" label="Months not paid yet" labelPosition="start" />
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline" disabled={busy}>
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit" loading={busy} leadingIcon="document-download">
                Download
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {done ? `${done} downloaded.` : ""}
      </p>
    </div>
  );
}
