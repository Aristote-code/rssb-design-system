"use client";

import { FormSection } from "@/registry/ui/form-section";
import { Switch, SwitchGroup } from "@/registry/ui/switch";

/* A settings page laid out as Untitled UI's: each kind of message in a section, the channels as a SwitchGroup beside it. */
export function NotificationSettingsPage() {
  return (
    <div>
      <FormSection as="h3" title="Contribution reminders" description="Before each monthly contribution is due">
        <SwitchGroup legend="Send me reminders by">
          <Switch label="SMS" description="3 days before, to 078 812 3456" defaultChecked />
          <Switch label="Email" description="A week before, to uwase.aline@example.rw" />
          <Switch label="RSSB app" defaultChecked />
        </SwitchGroup>
      </FormSection>
      <FormSection as="h3" title="Payments and claims" description="When we pay you or a claim moves on">
        <SwitchGroup legend="Tell me by">
          <Switch label="SMS" defaultChecked />
          <Switch label="Email" defaultChecked />
          <Switch label="RSSB app" />
        </SwitchGroup>
      </FormSection>
      <FormSection as="h3" title="Statements" description="Your yearly pension statement and monthly summaries">
        <SwitchGroup legend="Send statements by">
          <Switch label="Email" description="As a PDF, on the first day of each month" />
          <Switch label="Post" description="Once a year, to your home address" />
        </SwitchGroup>
      </FormSection>
    </div>
  );
}
