import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function EmployerFaq() {
  return (
    <Accordion>
      <AccordionItem value="register">
        <AccordionTrigger>How do I register a new employee?</AccordionTrigger>
        <AccordionContent>Under Employees, choose Add employee and enter their national ID number.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="leaver">
        <AccordionTrigger>An employee has left. What do I do?</AccordionTrigger>
        <AccordionContent>Record the last day of work under Employees before the next declaration.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
