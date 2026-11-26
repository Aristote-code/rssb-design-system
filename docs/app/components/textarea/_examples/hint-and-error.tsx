import { Textarea } from "@/registry/ui/textarea";

export function WhatHappenedTooShort() {
  return (
    <Textarea
      label="Describe what happened"
      hint="Say what you were doing, where you were and how you were hurt"
      required
      name="whatHappened"
      defaultValue="Hurt my hand"
      error="Say what you were doing when you hurt your hand, and where you were"
    />
  );
}
