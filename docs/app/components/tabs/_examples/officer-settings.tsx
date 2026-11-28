import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function BranchSettings() {
  return (
    <Tabs defaultValue="branch" orientation="vertical">
      <TabsList aria-label="Branch settings">
        <TabsTrigger value="branch" icon="building">
          Branch
        </TabsTrigger>
        <TabsTrigger value="officers" icon="people" count={12}>
          Officers
        </TabsTrigger>
        <TabsTrigger value="hours" icon="clock">
          Opening hours
        </TabsTrigger>
        <TabsTrigger value="alerts" icon="notification">
          Alerts
        </TabsTrigger>
      </TabsList>
      <TabsContent value="branch">
        <p className="m-0 text-secondary">Huye branch, Southern Province.</p>
      </TabsContent>
      <TabsContent value="officers">
        <p className="m-0 text-secondary">12 officers, 2 of them supervisors.</p>
      </TabsContent>
      <TabsContent value="hours">
        <p className="m-0 text-secondary">Monday to Friday, 7:00 to 17:00.</p>
      </TabsContent>
      <TabsContent value="alerts">
        <p className="m-0 text-secondary">Claims waiting more than 5 days.</p>
      </TabsContent>
    </Tabs>
  );
}
