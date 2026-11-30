/**
 * The live fixes of Switch's Figma page, each the fix of the bad example of the same title in
 * specs/switch.md. Kept apart from switch.tsx: the fix of "A switch that waits for Save" is a
 * form of checkboxes with a Save button, which the checker would read as one screen with the
 * module's switches.
 */
import type * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { Switch, SwitchGroup } from "@/registry/ui/switch";

/* Keep the Save button and use checkboxes (the other fix: save each switch as it changes). */
function SaveWithCheckboxes() {
  return (
    <div className="flex flex-col gap-24">
      <div className="flex flex-col">
        <Checkbox name="sms" label="Contact me by SMS" tabIndex={-1} />
        <Checkbox name="email" label="Contact me by email" tabIndex={-1} />
      </div>
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Save preferences
        </Button>
      </div>
    </div>
  );
}

/** Keyed by the ### title of the bad example in specs/switch.md. */
export function liveFixes(): Record<string, React.ReactNode> {
  return {
    "A switch that waits for Save": <SaveWithCheckboxes />,
    "The label says the state, or an action": <Switch label="Email statements every month" defaultChecked tabIndex={-1} />,
    "State words and extra text beside the switch": <Switch label="SMS reminders" defaultChecked tabIndex={-1} />,
    "Colour-only state, hand-drawn": <Switch label="SMS reminders before each contribution is due" tabIndex={-1} />,
    "Props from another library": <Switch label="Show amounts in RWF" tabIndex={-1} />,
    "Switch rows divided by hand": (
      <SwitchGroup legend="Reminders">
        <Switch label="SMS reminders" tabIndex={-1} />
        <Switch label="Email reminders" tabIndex={-1} />
      </SwitchGroup>
    ),
  };
}
