"use client";

import * as React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function ReviewChecklist() {
  const [open, setOpen] = React.useState<string[]>(["patient"]);
  return (
    <div className="grid gap-12">
      <Accordion value={open} onValueChange={setOpen}>
        <AccordionItem value="patient">
          <AccordionTrigger>Patient details</AccordionTrigger>
          <AccordionContent>Jean Bosco Habimana, member RSSB-0042-7781, 2 dependants.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="treatment">
          <AccordionTrigger>Treatment</AccordionTrigger>
          <AccordionContent>Outpatient visit at CHUK on 28 October 2026, RWF 46,500.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="attachments">
          <AccordionTrigger>Attachments (3)</AccordionTrigger>
          <AccordionContent>Invoice, prescription and medical report.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <p role="status" className="m-0 text-caption-regular text-muted">{`${open.length} of 3 sections open`}</p>
    </div>
  );
}
