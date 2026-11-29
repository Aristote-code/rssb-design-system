"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { Select, SelectItem } from "@/registry/ui/select";
import { Switch, SwitchGroup } from "@/registry/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

/* L7 Settings, member: Tabs for the groups. Switches save the moment they change (no Save button,
   a status line says it was saved); a form of fields ends with Save changes. Never both in one group. */
export function MemberSettings() {
  const [sms, setSms] = React.useState(true);
  const [saved, setSaved] = React.useState("");
  const change = (set: (v: boolean) => void) => (v: boolean) => {
    set(v);
    setSaved("Saved");
  };
  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Settings" description="Your contact details, language and the messages RSSB sends you." divider={false} />
      <Tabs defaultValue="messages">
        <TabsList aria-label="Settings">
          <TabsTrigger value="details">Contact details</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="consents">Consents</TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <form className="flex flex-col" onSubmit={(e) => e.preventDefault()}>
            <FormSection title="Contact details" description="We send SMS and letters here.">
              <Input required type="tel" label="Phone number" defaultValue="0788 123 456" autoComplete="tel" />
              <Input type="email" label="Email" defaultValue="habimana.eric@gmail.com" autoComplete="email" />
            </FormSection>
            <FormSection title="Language" description="The language of messages and letters.">
              <Select required label="Language" defaultValue="rw">
                <SelectItem value="rw">Kinyarwanda</SelectItem>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
              </Select>
            </FormSection>
            <ActionFooter>
              <Button type="button" variant="outline">Cancel</Button>
              <Button type="submit">Save changes</Button>
            </ActionFooter>
          </form>
        </TabsContent>
        <TabsContent value="messages">
          <div className="flex flex-col gap-12">
            <SwitchGroup legend="Messages by SMS" hint="Changes are saved as you make them.">
              <Switch label="Reminder before each contribution is due" checked={sms} onCheckedChange={change(setSms)} />
              <Switch label="When a claim changes status" defaultChecked onCheckedChange={() => setSaved("Saved")} />
              <Switch label="News about RSSB services" onCheckedChange={() => setSaved("Saved")} />
            </SwitchGroup>
            <p role="status" className="m-0 min-h-control-sm-height text-caption-regular text-secondary">{saved}</p>
          </div>
        </TabsContent>
        <TabsContent value="consents">
          <SwitchGroup legend="How we use your information" hint="Changes are saved as you make them.">
            <Switch label="Run my RSSB account" description="Needed to pay contributions and benefits, so it cannot be turned off" checked disabled />
            <Switch label="Share my medical history with health facilities" description="Doctors at a facility you visit can see past visits" defaultChecked />
          </SwitchGroup>
        </TabsContent>
      </Tabs>
    </div>
  );
}
