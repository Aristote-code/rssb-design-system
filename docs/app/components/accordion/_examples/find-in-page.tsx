import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function DocumentsNeeded() {
  return (
    <Accordion>
      <AccordionItem value="medical">
        <AccordionTrigger>Medical insurance claim</AccordionTrigger>
        <AccordionContent>The invoice from the facility and the prescription.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="injury">
        <AccordionTrigger>Occupational injury claim</AccordionTrigger>
        <AccordionContent>The accident report signed by your employer and a medical report from the treating doctor.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
