/**
 * The live Don'ts of Textarea's Figma page, drawn with the real component so designers see the
 * mistake itself. Each is the bad example of the same title in specs/textarea.md. The other
 * library's props, the hand-made text area and the size in the class cannot be drawn with RSSB
 * props, so those three show their code only.
 */
import type * as React from "react";
import { Textarea } from "@/registry/ui/textarea";

/* A counter in figures under a wrapper, not tied to the field (the hard limit itself is in the code). */
function HardLimit() {
  return (
    <div className="flex w-full flex-col">
      <Textarea label="What is wrong with your statement" required tabIndex={-1} className="w-full" />
      <p className="m-0 text-caption-medium text-muted">0 / 500</p>
    </div>
  );
}

/** Keyed by the ### title of the bad example in specs/textarea.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "A hard limit that cuts pasted text": <HardLimit />,
  };
}
