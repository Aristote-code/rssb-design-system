import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function PensionFaq() {
  return (
    <Accordion>
      <AccordionItem value="age">
        <AccordionTrigger>When can I get my pension?</AccordionTrigger>
        <AccordionContent>From age 60, once you have contributed for at least 15 years.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="amount">
        <AccordionTrigger>How is my pension calculated?</AccordionTrigger>
        <AccordionContent>From your average salary over your best years and the number of years you contributed.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="abroad">
        <AccordionTrigger>Can I get my pension if I live abroad?</AccordionTrigger>
        <AccordionContent>Yes. It is paid to a bank account in your name, in Rwanda or abroad.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
