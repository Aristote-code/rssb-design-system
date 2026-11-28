import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function MedicalFaq() {
  return (
    <Accordion>
      <AccordionItem value="facilities" headingLevel={2}>
        <AccordionTrigger>Which hospitals accept my card?</AccordionTrigger>
        <AccordionContent>Every RSSB-accredited hospital, health centre and pharmacy in Rwanda. Search the list of facilities by district.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="dependants" headingLevel={2}>
        <AccordionTrigger>Who can I add as a dependant?</AccordionTrigger>
        <AccordionContent>Your spouse and your children under 18, or under 25 while they study full time.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="share" headingLevel={2}>
        <AccordionTrigger>How much do I pay at the facility?</AccordionTrigger>
        <AccordionContent>15% of the cost of care and medicines. RSSB pays the rest directly to the facility.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
