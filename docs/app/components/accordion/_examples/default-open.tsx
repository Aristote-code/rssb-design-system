import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function MaternityDetails() {
  return (
    <Accordion defaultValue="who">
      <AccordionItem value="who">
        <AccordionTrigger>Who can get maternity leave pay</AccordionTrigger>
        <AccordionContent>Every employed woman whose employer declares her to RSSB, from her first month of work.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="how-long">
        <AccordionTrigger>How long it lasts</AccordionTrigger>
        <AccordionContent>12 weeks on full pay. RSSB pays weeks 7 to 12; your employer pays the first 6.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="apply">
        <AccordionTrigger>How to apply</AccordionTrigger>
        <AccordionContent>Your employer applies for you with the birth notification from the health facility.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
