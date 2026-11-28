import { Badge } from "@/registry/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function ClaimSummary() {
  return (
    <section className="grid gap-16" aria-labelledby="clm-title">
      <div className="flex flex-wrap items-center gap-12">
        <h3 id="clm-title" className="m-0 text-feature-bold text-primary">
          Claim CLM-2026-0142
        </h3>
        <Badge variant="primary">In review</Badge>
      </div>
      <Accordion type="single" defaultValue="treatment">
        <AccordionItem value="patient" headingLevel={4}>
          <AccordionTrigger>Who was treated</AccordionTrigger>
          <AccordionContent>Jean Bosco Habimana, member RSSB-0042-7781.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="treatment" headingLevel={4}>
          <AccordionTrigger>Care received</AccordionTrigger>
          <AccordionContent>Outpatient visit at CHUK on 28 October 2026: consultation and blood tests, RWF 46,500.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="attachments" headingLevel={4}>
          <AccordionTrigger>Files (3)</AccordionTrigger>
          <AccordionContent>Invoice, prescription and medical report.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
