import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function BenefitSections() {
  return (
    <section className="grid gap-16" aria-labelledby="injury-title">
      <h2 id="injury-title" className="m-0 text-heading-4 text-primary">
        Occupational injury
      </h2>
      <Accordion>
        <AccordionItem value="covered" headingLevel={3}>
          <AccordionTrigger>What is covered</AccordionTrigger>
          <AccordionContent>Injuries at work or on the way to and from work, and illnesses caused by your job.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="report" headingLevel={3}>
          <AccordionTrigger>How to report an injury</AccordionTrigger>
          <AccordionContent>Your employer reports it to RSSB within 8 days.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
