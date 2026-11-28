import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function Declarations() {
  return (
    <Tabs defaultValue="drafts">
      <TabsList aria-label="Declarations">
        <TabsTrigger value="drafts" count={2}>
          Drafts
        </TabsTrigger>
        <TabsTrigger value="submitted" count={14}>
          Submitted
        </TabsTrigger>
        <TabsTrigger value="paid">Paid</TabsTrigger>
      </TabsList>
      <TabsContent value="drafts">
        <p className="m-0 text-secondary">October and November 2026 are not submitted yet.</p>
      </TabsContent>
      <TabsContent value="submitted">
        <p className="m-0 text-secondary">14 declarations waiting for payment.</p>
      </TabsContent>
      <TabsContent value="paid">
        <p className="m-0 text-secondary">Every declaration paid since January 2024.</p>
      </TabsContent>
    </Tabs>
  );
}
