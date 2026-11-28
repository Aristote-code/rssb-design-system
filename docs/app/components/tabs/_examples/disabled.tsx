import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function PensionRecord() {
  return (
    <div className="grid gap-8">
      <Tabs defaultValue="contributions">
        <TabsList aria-label="Pension">
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
          <TabsTrigger value="estimate">Estimate</TabsTrigger>
          <TabsTrigger value="payments" disabled aria-describedby="payments-why">
            Payments
          </TabsTrigger>
        </TabsList>
        <TabsContent value="contributions">
          <p className="m-0 text-secondary">16 years and 4 months of contributions.</p>
        </TabsContent>
        <TabsContent value="estimate">
          <p className="m-0 text-secondary">About RWF 212,000 a month from age 60.</p>
        </TabsContent>
        <TabsContent value="payments">
          <p className="m-0 text-secondary">No payments yet.</p>
        </TabsContent>
      </Tabs>
      <p id="payments-why" className="m-0 text-caption-regular text-muted">
        Payments opens when your pension starts.
      </p>
    </div>
  );
}
