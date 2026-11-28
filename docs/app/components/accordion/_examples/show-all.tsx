import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

const YEARS = [
  ["2026", "RWF 1,284,000 from January to November, every month on time."],
  ["2025", "RWF 1,392,000 for 12 months."],
  ["2024", "RWF 1,296,000 for 12 months; March paid 9 days late."],
  ["2023", "RWF 1,104,000 for 12 months."],
  ["2022", "RWF 498,000 for 6 months, from July."],
];

export function ContributionYears() {
  return (
    <Accordion>
      {YEARS.map(([year, text]) => (
        <AccordionItem key={year} value={year}>
          <AccordionTrigger>{`${year} contributions`}</AccordionTrigger>
          <AccordionContent>{text}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
