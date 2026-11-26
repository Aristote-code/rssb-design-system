"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function NotificationChannels() {
  const [status, setStatus] = React.useState("");

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const picked = new FormData(event.currentTarget).getAll("channels");
        setStatus(picked.length ? "Your contact preferences are saved." : "Saved. We will only show updates in your account.");
      }}
      className="grid gap-24"
    >
      <CheckboxGroup
        legend="How should we tell you about your contributions?"
        hint="We send a message when your employer pays and when a payment is late"
        name="channels"
        defaultValue={["sms"]}
      >
        <Checkbox value="sms" label="SMS" description="To 0788 ••• 245" />
        <Checkbox value="email" label="Email" description="To uwase.aline@example.rw" />
        <Checkbox value="whatsapp" label="WhatsApp" description="To 0788 ••• 245" />
      </CheckboxGroup>
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Save preferences</Button>
      </div>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {status}
      </p>
    </form>
  );
}
