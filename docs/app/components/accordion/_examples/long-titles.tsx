import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, AccordionTextProvider } from "@/registry/ui/accordion";

export function FaqKinyarwanda() {
  return (
    <AccordionTextProvider text={{ showAll: "Erekana ibice byose", hideAll: "Hisha ibice byose" }}>
      <Accordion lang="rw">
        <AccordionItem value="ibitaro">
          <AccordionTrigger>Ni ibihe bitaro byakira ikarita yanjye y&apos;ubwishingizi bw&apos;indwara?</AccordionTrigger>
          <AccordionContent>Ibitaro byose, ibigo nderabuzima na farumasi byemewe na RSSB mu Rwanda.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="abagenerwa">
          <AccordionTrigger>Ni nde nshobora kwandikisha nk&apos;uwo ntunze?</AccordionTrigger>
          <AccordionContent>Uwo mwashakanye n&apos;abana bawe bari munsi y&apos;imyaka 18.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="kwishyura">
          <AccordionTrigger>Nishyura angahe kwa muganga?</AccordionTrigger>
          <AccordionContent>15% by&apos;ikiguzi cy&apos;ubuvuzi n&apos;imiti.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="ikarita">
          <AccordionTrigger>Nabura ikarita nkore iki?</AccordionTrigger>
          <AccordionContent>Saba indi ku ishami rya RSSB rikwegereye.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </AccordionTextProvider>
  );
}
