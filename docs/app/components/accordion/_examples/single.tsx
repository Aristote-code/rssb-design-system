import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function PaymentMethods() {
  return (
    <Accordion type="single" defaultValue="momo">
      <AccordionItem value="momo">
        <AccordionTrigger>Mobile money</AccordionTrigger>
        <AccordionContent>Dial *182# (MTN) or *500# (Airtel), choose RSSB and enter your declaration number.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="bank">
        <AccordionTrigger>Bank transfer</AccordionTrigger>
        <AccordionContent>Pay into any RSSB account and give your declaration number as the reference.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="irembo">
        <AccordionTrigger>Irembo</AccordionTrigger>
        <AccordionContent>Pay online with a card or mobile money from the RSSB page on Irembo.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
