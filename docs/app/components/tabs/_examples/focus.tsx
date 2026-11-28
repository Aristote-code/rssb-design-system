import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function StatementYears() {
  return (
    <Tabs defaultValue="2026">
      <TabsList aria-label="Statement year">
        <TabsTrigger value="2026" data-force-state="focus">
          2026
        </TabsTrigger>
        <TabsTrigger value="2025">2025</TabsTrigger>
        <TabsTrigger value="2024">2024</TabsTrigger>
      </TabsList>
      <TabsContent value="2026">
        <p className="m-0 text-secondary">RWF 1,284,000 contributed so far this year.</p>
      </TabsContent>
      <TabsContent value="2025">
        <p className="m-0 text-secondary">RWF 1,392,000 contributed in 2025.</p>
      </TabsContent>
      <TabsContent value="2024">
        <p className="m-0 text-secondary">RWF 1,296,000 contributed in 2024.</p>
      </TabsContent>
    </Tabs>
  );
}
