import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function ClaimParts() {
  return (
    <div className="grid gap-8">
      <Accordion>
        <AccordionItem value="patient">
          <AccordionTrigger>Patient</AccordionTrigger>
          <AccordionContent>Jean Bosco Habimana, member RSSB-0042-7781.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="decision" disabled>
          <AccordionTrigger aria-describedby="decision-why">Decision</AccordionTrigger>
          <AccordionContent>Not decided yet.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <p id="decision-why" className="m-0 text-caption-regular text-muted">
        The decision shows once the claim is reviewed.
      </p>
    </div>
  );
}
