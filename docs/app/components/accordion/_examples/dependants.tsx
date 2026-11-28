import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function DependantRules() {
  return (
    <Accordion>
      <AccordionItem value="spouse">
        <AccordionTrigger icon="heart">Spouse</AccordionTrigger>
        <AccordionContent>Your husband or wife, with your marriage certificate.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="children">
        <AccordionTrigger icon="people">Children</AccordionTrigger>
        <AccordionContent>Children under 18, or under 25 while they study full time, with their birth certificate.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="parents">
        <AccordionTrigger icon="profile-2user">Parents</AccordionTrigger>
        <AccordionContent>Parents cannot be added as dependants. They can join community-based health insurance.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
