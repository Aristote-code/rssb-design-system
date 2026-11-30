/**
 * The live Don'ts of Checkbox's Figma page, drawn with the real component so designers see the
 * mistake itself. Each is the bad example of the same title in specs/checkbox.md. The hand-drawn
 * box and the other library's props cannot be drawn with RSSB components, so those two show their
 * code only.
 */
import type * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

function ErrorOnEveryOption() {
  return (
    <div className="flex w-full flex-col gap-24">
      <Checkbox name="benefits" value="pension" label="Old-age pension" error="This field is required" tabIndex={-1} />
      <Checkbox name="benefits" value="maternity" label="Maternity leave benefit" error="This field is required" tabIndex={-1} />
      <div className="flex">
        <Button type="submit" disabled>
          Continue
        </Button>
      </div>
    </div>
  );
}

/* Looks like any checkbox; the mistake (it saves the moment it changes) is in its code. */
function ActsAtOnce() {
  return <Checkbox label="SMS reminders" tabIndex={-1} />;
}

function PreTickedConsent() {
  return <Checkbox name="share" label="I agree to share my records with King Faisal Hospital" defaultChecked tabIndex={-1} />;
}

function WordsAroundTheOptions() {
  return (
    <CheckboxGroup legend="Which benefits are you applying for? (required)" hint="Select all that apply" name="figma-bad-benefits" required>
      <Checkbox value="pension" label="Old-age pension" tabIndex={-1} />
      <Checkbox value="maternity" label="Maternity leave benefit" tabIndex={-1} />
      <p className="m-0 text-caption-regular text-muted">or</p>
      <Checkbox value="none" label="None of these" exclusive tabIndex={-1} />
    </CheckboxGroup>
  );
}

/** Keyed by the ### title of the bad example in specs/checkbox.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "An error on every option, and a disabled submit button": <ErrorOnEveryOption />,
    "A checkbox that acts at once": <ActsAtOnce />,
    "Pre-ticked consent": <PreTickedConsent />,
    "Words around the options": <WordsAroundTheOptions />,
  };
}
