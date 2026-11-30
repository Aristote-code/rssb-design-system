/**
 * The live Don'ts of Radio's Figma page, drawn with the real components so designers see the
 * mistake itself. Each is the bad example of the same title in specs/radio.md. The hand-built
 * radios and the other library's props cannot be drawn with RSSB components, so those two show
 * their code only.
 */
import type * as React from "react";
import { Button } from "@/registry/ui/button";
import { Radio, RadioGroup } from "@/registry/ui/radio";

/* A question with legal weight, answered before the person reads it. */
function QuestionAnsweredForThePerson() {
  return (
    <RadioGroup legend="What is your marital status?" defaultValue="single" required>
      <Radio value="single" label="Single" tabIndex={-1} />
      <Radio value="married" label="Married" tabIndex={-1} />
      <Radio value="widowed" label="Widowed" tabIndex={-1} />
      <Radio value="divorced" label="Divorced" tabIndex={-1} />
    </RadioGroup>
  );
}

/* Two buttons that answer a question: no chosen state, no error, no way back. */
function YesNoButtons() {
  return (
    <div className="flex flex-col gap-8">
      <p className="m-0 text-caption-medium text-secondary">Do you have dependants?</p>
      <div className="flex gap-8">
        <Button variant="outline" tabIndex={-1}>
          Yes
        </Button>
        <Button variant="outline" tabIndex={-1}>
          No
        </Button>
      </div>
    </div>
  );
}

/** Keyed by the ### title of the bad example in specs/radio.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "A question answered for the person": <QuestionAnsweredForThePerson />,
    "Yes and No as two buttons": <YesNoButtons />,
  };
}
