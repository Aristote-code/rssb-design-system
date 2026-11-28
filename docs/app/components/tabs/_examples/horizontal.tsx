import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function BenefitTabs() {
  return (
    <Tabs defaultValue="pension">
      <TabsList aria-label="Benefits">
        <TabsTrigger value="pension">Pension</TabsTrigger>
        <TabsTrigger value="medical">Medical insurance</TabsTrigger>
        <TabsTrigger value="maternity">Maternity leave</TabsTrigger>
      </TabsList>
      <TabsContent value="pension">
        <p className="m-0 text-secondary">Paid every month from age 60, after at least 15 years of contributions.</p>
      </TabsContent>
      <TabsContent value="medical">
        <p className="m-0 text-secondary">Covers you and your dependants at every accredited health facility.</p>
      </TabsContent>
      <TabsContent value="maternity">
        <p className="m-0 text-secondary">12 weeks of leave on full pay, paid by RSSB through your employer.</p>
      </TabsContent>
    </Tabs>
  );
}
