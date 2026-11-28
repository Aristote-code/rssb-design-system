import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function HealthCover() {
  return (
    <Tabs defaultValue="card">
      <TabsList aria-label="Medical insurance">
        <TabsTrigger value="card" icon="personalcard">
          Card
        </TabsTrigger>
        <TabsTrigger value="dependants" icon="profile-2user">
          Dependants
        </TabsTrigger>
        <TabsTrigger value="facilities" icon="hospital">
          Facilities
        </TabsTrigger>
      </TabsList>
      <TabsContent value="card">
        <p className="m-0 text-secondary">Card RSSB-0042-7781, valid until 31 December 2026.</p>
      </TabsContent>
      <TabsContent value="dependants">
        <p className="m-0 text-secondary">Your spouse and 2 children are covered.</p>
      </TabsContent>
      <TabsContent value="facilities">
        <p className="m-0 text-secondary">Every RSSB-accredited hospital, health centre and pharmacy.</p>
      </TabsContent>
    </Tabs>
  );
}
