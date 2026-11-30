/**
 * The live Don'ts of Switch's Figma page, drawn with the real components so designers see the
 * mistake itself. Each is the bad example of the same title in specs/switch.md. The hand-drawn
 * switch, the other library's props and the rows divided by hand cannot be drawn with RSSB
 * components, so those three show their code only.
 */
import type * as React from "react";
import { Button } from "@/registry/ui/button";
import { Switch } from "@/registry/ui/switch";

/* Switches above a Save button: people leave before they press it. */
function WaitsForSave() {
  return (
    <div className="flex flex-col gap-24">
      <div className="flex flex-col">
        <Switch label="Contact me by SMS" tabIndex={-1} />
        <Switch label="Contact me by email" tabIndex={-1} />
      </div>
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Save preferences
        </Button>
      </div>
    </div>
  );
}

/* Drawn while it is on: the label reads as an action and changes with the state. */
function LabelSaysTheState() {
  return <Switch label="Disable email statements" defaultChecked tabIndex={-1} />;
}

/* A "(required)" mark in the label and an On word beside the switch. */
function StateWords() {
  return (
    <div className="flex items-center gap-8">
      <Switch label="SMS reminders (required)" defaultChecked tabIndex={-1} />
      <span className="text-caption-regular text-muted">On</span>
    </div>
  );
}

/** Keyed by the ### title of the bad example in specs/switch.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "A switch that waits for Save": <WaitsForSave />,
    "The label says the state, or an action": <LabelSaysTheState />,
    "State words and extra text beside the switch": <StateWords />,
  };
}
