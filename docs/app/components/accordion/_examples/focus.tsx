import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function ClaimFaq() {
  return (
    <Accordion>
      <AccordionItem value="time">
        <AccordionTrigger data-force-state="focus">How long does a claim take?</AccordionTrigger>
        <AccordionContent>Most claims are decided within 10 working days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="refused">
        <AccordionTrigger>What if my claim is refused?</AccordionTrigger>
        <AccordionContent>You can ask for a review within 30 days of the decision.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
