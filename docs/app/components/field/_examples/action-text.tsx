"use client";

import * as React from "react";
import { Field, FieldAction, useFieldText } from "@/registry/ui/field";
import { TextControl } from "./text-control";

/* How Input draws its password Show / Hide: a text FieldAction, named with the whole action, and a
   polite status after each change. Product code writes <Input type="password" />. */
export function NewPassword() {
  const text = useFieldText();
  const [shown, setShown] = React.useState(false);
  const [status, setStatus] = React.useState("");
  const toggle = () => {
    setShown(!shown);
    setStatus(shown ? text.passwordHidden : text.passwordShown);
  };
  return (
    <Field label="New password" hint="At least 10 characters" required>
      <TextControl
        type={shown ? "text" : "password"}
        name="newPassword"
        autoComplete="new-password"
        spellCheck={false}
        autoCapitalize="off"
        action={
          // A pointer press keeps the caret in the password; Enter or Space toggle from the keyboard.
          <FieldAction aria-label={shown ? text.hidePassword : text.showPassword} onMouseDown={(event) => event.preventDefault()} onClick={toggle}>
            {shown ? text.hide : text.show}
          </FieldAction>
        }
      />
      <span role="status" className="sr-only">
        {status}
      </span>
    </Field>
  );
}
