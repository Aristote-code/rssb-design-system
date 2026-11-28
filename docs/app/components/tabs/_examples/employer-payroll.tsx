import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

const SCHEMES = [
  { value: "pension", label: "Pension", rows: [["Aline Uwase", "RWF 63,000"], ["Eric Mugisha", "RWF 48,600"], ["Claudine Mukamana", "RWF 41,400"]] },
  { value: "medical", label: "Medical", rows: [["Aline Uwase", "RWF 39,375"], ["Eric Mugisha", "RWF 30,375"], ["Claudine Mukamana", "RWF 25,875"]] },
  { value: "maternity", label: "Maternity", rows: [["Aline Uwase", "RWF 3,150"], ["Eric Mugisha", "RWF 2,430"], ["Claudine Mukamana", "RWF 2,070"]] },
];

export function EmployeeContributions() {
  return (
    <Tabs defaultValue="pension">
      <TabsList aria-label="November 2026 contributions">
        {SCHEMES.map((s) => (
          <TabsTrigger key={s.value} value={s.value}>
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {SCHEMES.map((s) => (
        <TabsContent key={s.value} value={s.value}>
          <ul className="m-0 grid list-none gap-8 p-0">
            {s.rows.map(([name, amount]) => (
              <li key={name} className="flex justify-between gap-16 border-0 border-b border-solid border-default pb-8">
                <span className="text-primary">{name}</span>
                <span className="text-primary">{amount}</span>
              </li>
            ))}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  );
}
