/**
 * The live Don'ts of Alert's Figma page, drawn with the real component so designers see the
 * mistake itself. Each is the bad example of the same title in specs/alert.md. The restyled alert,
 * the free icon and the made-up variant cannot be drawn with RSSB props, so those three show their
 * code only.
 */
import type * as React from "react";
import { Alert } from "@/registry/ui/alert";

/* Field errors gathered in an alert above the form: they say nothing about where each field is,
   and the fields themselves carry no error. */
function FormErrorsInAnAlert() {
  return (
    <Alert variant="error" title="Please correct the errors" className="w-full">
      Member ID is required. Phone number is invalid.
    </Alert>
  );
}

/** Keyed by the ### title of the bad example in specs/alert.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "Form errors in an alert (review only)": <FormErrorsInAnAlert />,
  };
}
