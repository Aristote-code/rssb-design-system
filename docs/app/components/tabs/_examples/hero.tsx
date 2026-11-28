import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function MemberRecord() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Member record">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="contributions">Contributions</TabsTrigger>
        <TabsTrigger value="claims" count={2}>
          Claims
        </TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <p className="m-0 text-secondary">Member since March 2014, employed by Kigali Logistics Ltd.</p>
      </TabsContent>
      <TabsContent value="contributions">
        <p className="m-0 text-secondary">RWF 1,284,000 paid in 2026, every month on time.</p>
      </TabsContent>
      <TabsContent value="claims">
        <p className="m-0 text-secondary">2 claims in review: medical insurance and maternity leave.</p>
      </TabsContent>
      <TabsContent value="documents">
        <p className="m-0 text-secondary">National ID, employment contract and 3 statements.</p>
      </TabsContent>
    </Tabs>
  );
}
