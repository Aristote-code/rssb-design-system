"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CardSelectable } from "@/registry/ui/card";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function ReminderChannels() {
  const [saved, setSaved] = React.useState("");
  return (
    <form
      className="grid gap-24"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved("Your reminder settings are saved.");
      }}
    >
      <CheckboxGroup
        legend="How should we remind you before a contribution is due?"
        hint="Select all that apply"
        name="reminders"
        defaultValue={["sms"]}
        hideNecessity
        onValueChange={() => setSaved("")}
      >
        <CardSelectable>
          <Checkbox value="sms" label="Text message" description="3 days before, to 078 812 3456" />
        </CardSelectable>
        <CardSelectable>
          <Checkbox value="email" label="Email" description="A week before, to uwase.aline@example.rw" />
        </CardSelectable>
        <CardSelectable>
          <Checkbox value="app" label="Notification in the RSSB app" description="On the morning of the due date" />
        </CardSelectable>
      </CheckboxGroup>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Save reminders</Button>
        <p role="status" className="m-0 text-caption-regular text-secondary">
          {saved}
        </p>
      </div>
    </form>
  );
}
