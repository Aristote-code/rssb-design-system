"use client";

import { PageHeader } from "@/registry/ui/page-header";
import { Switch, SwitchGroup } from "@/registry/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

/* L7 on a phone, in Kinyarwanda: the Tabs scroll sideways, the switch rows wrap their longer
   labels and keep the switch beside them. */
export function SettingsPhoneRw() {
  return (
    <div lang="rw" className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Igenamiterere" description="Aho tukwandikira, ururimi n'ubutumwa RSSB ikoherereza." divider={false} />
      <Tabs defaultValue="messages">
        <TabsList aria-label="Igenamiterere">
          <TabsTrigger value="details">Aho tukwandikira</TabsTrigger>
          <TabsTrigger value="messages">Ubutumwa</TabsTrigger>
          <TabsTrigger value="consents">Uburenganzira</TabsTrigger>
        </TabsList>
        <TabsContent value="messages">
          <SwitchGroup legend="Ubutumwa bugufi (SMS)" hint="Impinduka zibikwa uko uzikora.">
            <Switch label="Kunyibutsa mbere y'uko umusanzu ugera" defaultChecked />
            <Switch label="Iyo ikirego cyanjye gihinduye aho kigeze" defaultChecked />
            <Switch label="Amakuru ku serivisi za RSSB" />
          </SwitchGroup>
        </TabsContent>
      </Tabs>
    </div>
  );
}
