import { PageHeader } from "@/registry/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function MemberTabsHeader() {
  return (
    <div className="flex flex-col gap-16">
      <PageHeader titleAs="h2" title="Kamikazi Eliane" description="Old-age pension, member since 1998" divider={false} />
      <Tabs defaultValue="personal">
        <TabsList aria-label="Member record">
          <TabsTrigger value="personal">Details</TabsTrigger>
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
        </TabsList>
        <TabsContent value="personal">
          <p className="m-0 text-content-regular text-secondary">Date of birth, address and next of kin.</p>
        </TabsContent>
        <TabsContent value="contributions">
          <p className="m-0 text-content-regular text-secondary">26 years and 7 months of contributions.</p>
        </TabsContent>
        <TabsContent value="applications">
          <p className="m-0 text-content-regular text-secondary">One old-age pension application.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
