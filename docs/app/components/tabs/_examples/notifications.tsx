import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function Inbox() {
  return (
    <Tabs defaultValue="unread">
      <TabsList aria-label="Messages">
        <TabsTrigger value="unread" count={4} countLabel="4 unread">
          Unread
        </TabsTrigger>
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="archived">Archived</TabsTrigger>
      </TabsList>
      <TabsContent value="unread">
        <p className="m-0 text-secondary">Your November contribution was received.</p>
      </TabsContent>
      <TabsContent value="all">
        <p className="m-0 text-secondary">32 messages since January.</p>
      </TabsContent>
      <TabsContent value="archived">
        <p className="m-0 text-secondary">No archived messages.</p>
      </TabsContent>
    </Tabs>
  );
}
