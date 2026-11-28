import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";

export function PaymentHelp() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Paying your contributions</CardTitle>
      </CardHeader>
      <Accordion variant="flush">
        <AccordionItem value="when">
          <AccordionTrigger>When is the payment due?</AccordionTrigger>
          <AccordionContent>By the 15th of the month after the salary month.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="how">
          <AccordionTrigger>How can I pay?</AccordionTrigger>
          <AccordionContent>By bank transfer, MTN Mobile Money or Airtel Money, with your declaration number as the reference.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="late">
          <AccordionTrigger>What happens if I pay late?</AccordionTrigger>
          <AccordionContent>A penalty of 1.5% of the amount due for each month late.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
