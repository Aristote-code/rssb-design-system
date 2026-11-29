"use client";

import { FormSection } from "@/registry/ui/form-section";
import { PageHeader } from "@/registry/ui/page-header";
import { Switch, SwitchGroup } from "@/registry/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";
import { LayoutShell } from "./shell";

/* L7 Settings: PageHeader, Tabs for the groups, a FormSection per group. Switches come first and
   their labels after (switch.md rule 4), in a SwitchGroup that says changes save at once; a group
   of fields ends with Save changes in an ActionFooter instead. Never both in one group. */
export function SettingsLayout() {
  return (
    <LayoutShell id="l7" variant="member" current="profile">
      <PageHeader titleAs="h2" title="Settings" description="Your contact details, language and the messages RSSB sends you." divider={false} />
      <Tabs defaultValue="messages">
        <TabsList aria-label="Settings">
          <TabsTrigger value="details">Contact details</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="consents">Consents</TabsTrigger>
        </TabsList>
        <TabsContent value="messages">
          <FormSection title="Messages" description="Choose what RSSB sends you by SMS." layout="stacked">
            <SwitchGroup legend="Messages by SMS" hint="Changes are saved as you make them.">
              <Switch label="Reminder before each contribution is due" defaultChecked />
              <Switch label="When a claim changes status" defaultChecked />
              <Switch label="News about RSSB services" />
            </SwitchGroup>
          </FormSection>
        </TabsContent>
      </Tabs>
    </LayoutShell>
  );
}
