/**
 * The live Don'ts of Input's Figma page, drawn with the real component so designers see the
 * mistake itself. Each is the bad example of the same title in specs/input.md. The hand-made
 * field, the other library's props and type="number" cannot be drawn with RSSB props, so those
 * three show their code only.
 */
import type * as React from "react";
import { Input } from "@/registry/ui/input";

/* A country code fixed in the box: numbers from abroad cannot be typed. (The Clear button the bad
   example also puts in the box is not a prop, so it cannot be drawn.) */
function FixedCountryCode() {
  return <Input label="Phone number" type="tel" leadingText="+250" required className="w-full" />;
}

/* An asterisk in the label and an error that does not say what to do. */
function AsteriskAndGenericError() {
  return <Input label="Email *" hideNecessity type="email" error="This field is required" className="w-full" />;
}

/* A tick on fields nobody checked: "Valid" and "OK" say nothing the person did not know. */
function TickOnEveryField() {
  return (
    <div className="flex w-full flex-col gap-24">
      <Input label="Full name" required defaultValue="Ineza Julie" success="Valid" className="w-full" />
      <Input label="Email address" type="email" defaultValue="julie@example.com" success="OK" className="w-full" />
    </div>
  );
}

/* Copy on values people read, not type somewhere else. */
function CopyOnEverything() {
  return (
    <div className="flex w-full flex-col gap-24">
      <Input label="Full name" readOnly copyable defaultValue="Ineza Julie" className="w-full" />
      <Input label="Date of birth" readOnly copyable defaultValue="27 March 1985" className="w-full" />
    </div>
  );
}

/** Keyed by the ### title of the bad example in specs/input.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "A fixed country code and a button inside the box": <FixedCountryCode />,
    "An asterisk and a generic error": <AsteriskAndGenericError />,
    "A tick on every field": <TickOnEveryField />,
    "A copy button on a value nobody needs to copy": <CopyOnEverything />,
  };
}
