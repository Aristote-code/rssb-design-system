import { Textarea } from "@/registry/ui/textarea";

export function WhatHappened() {
  return (
    <Textarea
      label="Describe what happened"
      hint="Say what you were doing, where you were and how you were hurt"
      required
      name="whatHappened"
    />
  );
}
