"use client";

import * as React from "react";
import { FieldBox, fieldControlClasses, useFieldControl, type ControlSize } from "@/registry/ui/field";

export type TextControlProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> & {
  size?: ControlSize;
  /** Decorative parts before and after the value (aria-hidden: the label says the unit). */
  start?: React.ReactNode;
  end?: React.ReactNode;
  /** The field's one action: a FieldAction. */
  action?: React.ReactNode;
};

/** A text control on the Field parts: its id, aria and state come from the Field around it. */
export const TextControl = React.forwardRef<HTMLInputElement, TextControlProps>(function TextControl(
  { size = "md", start, end, action, ...props },
  ref,
) {
  const field = useFieldControl();
  if (!field) throw new Error("TextControl must be inside a Field.");
  return (
    <FieldBox size={size} invalid={field.invalid} disabled={field.disabled} readOnly={field.readOnly} start={start} end={end} action={action}>
      <input
        ref={ref}
        {...props}
        id={field.id}
        required={field.required || undefined}
        aria-required={field.required || undefined}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
        disabled={field.disabled || undefined}
        readOnly={field.readOnly || undefined}
        className={fieldControlClasses()}
      />
    </FieldBox>
  );
});
