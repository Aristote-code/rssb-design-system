import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

const SECTIONS = [
  { value: "overview", label: "Overview", text: "Kigali Logistics Ltd, TIN 102 334 871, 48 employees." },
  { value: "employees", label: "Employees", text: "48 registered employees, 3 joined this month." },
  { value: "declarations", label: "Declarations", text: "November 2026 is due on 15 December." },
  { value: "payments", label: "Payments", text: "RWF 8,412,000 paid in 2026." },
  { value: "arrears", label: "Arrears", text: "Nothing owed." },
  { value: "documents", label: "Documents", text: "Registration certificate and 11 receipts." },
  { value: "contacts", label: "Contacts", text: "Aline Uwase, human resources." },
];

export function EmployerFile() {
  return (
    <Tabs defaultValue="payments">
      <TabsList aria-label="Employer file">
        {SECTIONS.map((s) => (
          <TabsTrigger key={s.value} value={s.value}>
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {SECTIONS.map((s) => (
        <TabsContent key={s.value} value={s.value}>
          <p className="m-0 text-secondary">{s.text}</p>
        </TabsContent>
      ))}
    </Tabs>
  );
}
