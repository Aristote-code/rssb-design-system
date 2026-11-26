"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Switch } from "@/registry/ui/switch";

/** Controlled: the parent owns the state; data-calls counts onCheckedChange calls. */
export function ControlledCase() {
  const [on, setOn] = React.useState(false);
  const [calls, setCalls] = React.useState(0);
  return (
    <div data-calls={calls} data-value={String(on)}>
      <Switch
        label="Two-step sign-in"
        checked={on}
        onCheckedChange={(next) => {
          setOn(next);
          setCalls((n) => n + 1);
        }}
      />
    </div>
  );
}

/** Form participation: name and value are sent only while the switch is on. */
export function FormCase() {
  const [data, setData] = React.useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setData(new URLSearchParams(new FormData(event.currentTarget) as unknown as Record<string, string>).toString());
      }}
      className="grid gap-8"
    >
      <Switch label="Email statements every month" name="statements" value="monthly" />
      <div>
        <Button type="submit" variant="outline" size="sm" data-testid="read-form">
          Read form data
        </Button>
      </div>
      <output data-testid="form-data">{data}</output>
    </form>
  );
}

/** Saved on change: loading while the request runs, then a status message; the save fails. */
export function SavingCase() {
  const [on, setOn] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState("");
  return (
    <div className="grid gap-8">
      <Switch
        label="SMS reminders before each contribution is due"
        checked={on}
        loading={saving}
        onCheckedChange={(next) => {
          setOn(next);
          setSaving(true);
          setMessage("");
          window.setTimeout(() => {
            setOn(!next);
            setSaving(false);
            setMessage("Could not turn on SMS reminders. Try again.");
          }, 400);
        }}
      />
      <p role="status" className="text-caption-regular text-secondary">
        {message}
      </p>
    </div>
  );
}
