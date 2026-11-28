import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function HelpTopics() {
  return (
    <div className="grid gap-32">
      <Tabs defaultValue="members">
        <TabsList aria-label="Help for">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="employers">Employers</TabsTrigger>
          <TabsTrigger value="facilities">Health facilities</TabsTrigger>
        </TabsList>
        <TabsContent value="members">
          <p className="m-0 text-secondary">Pensions, medical insurance and maternity leave.</p>
        </TabsContent>
        <TabsContent value="employers">
          <p className="m-0 text-secondary">Registering employees and declaring contributions.</p>
        </TabsContent>
        <TabsContent value="facilities">
          <p className="m-0 text-secondary">Accreditation and claims for care given.</p>
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="members" orientation="vertical">
        <TabsList aria-label="Help for, vertical">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="employers">Employers</TabsTrigger>
          <TabsTrigger value="facilities">Health facilities</TabsTrigger>
        </TabsList>
        <TabsContent value="members">
          <p className="m-0 text-secondary">Pensions, medical insurance and maternity leave.</p>
        </TabsContent>
        <TabsContent value="employers">
          <p className="m-0 text-secondary">Registering employees and declaring contributions.</p>
        </TabsContent>
        <TabsContent value="facilities">
          <p className="m-0 text-secondary">Accreditation and claims for care given.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
