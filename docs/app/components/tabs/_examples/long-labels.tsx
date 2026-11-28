import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function SettingsKinyarwanda() {
  return (
    <Tabs defaultValue="umwirondoro" orientation="vertical" lang="rw">
      <TabsList aria-label="Igenamiterere">
        <TabsTrigger value="umwirondoro">Umwirondoro wanjye</TabsTrigger>
        <TabsTrigger value="umutekano">Umutekano wa konti</TabsTrigger>
        <TabsTrigger value="ubutumwa">Ubutumwa n&apos;imenyesha</TabsTrigger>
        <TabsTrigger value="ururimi">Ururimi</TabsTrigger>
      </TabsList>
      <TabsContent value="umwirondoro">
        <p className="m-0 text-secondary">Amazina yawe, nimero ya telefoni n&apos;aderesi.</p>
      </TabsContent>
      <TabsContent value="umutekano">
        <p className="m-0 text-secondary">Ijambo ry&apos;ibanga na telefoni zishobora kwinjira.</p>
      </TabsContent>
      <TabsContent value="ubutumwa">
        <p className="m-0 text-secondary">Ubutumwa twohereza kuri SMS no kuri imeyili.</p>
      </TabsContent>
      <TabsContent value="ururimi">
        <p className="m-0 text-secondary">Ururimi rwa serivisi n&apos;amabaruwa yawe.</p>
      </TabsContent>
    </Tabs>
  );
}
