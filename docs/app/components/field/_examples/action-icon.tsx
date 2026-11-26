"use client";

import * as React from "react";
import { Field, FieldAction } from "@/registry/ui/field";
import { Icon } from "@/registry/ui/icon";
import { TextControl } from "./text-control";

/* How SearchField draws Clear: an icon FieldAction with an aria-label, shown only while there is a
   value; it empties the box and puts focus back in it. */
export function FindMember() {
  const [value, setValue] = React.useState("40021734");
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <Field label="Find a member" hint="Member ID or national ID number" hideNecessity>
      <TextControl
        ref={input}
        name="member"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        start={
          <span aria-hidden="true" className="inline-flex shrink-0 text-icon-default">
            <Icon name="search-normal" size={20} />
          </span>
        }
        action={
          value ? (
            <FieldAction
              icon="close-circle"
              aria-label="Clear search"
              onClick={() => {
                setValue("");
                input.current?.focus();
              }}
            />
          ) : undefined
        }
      />
    </Field>
  );
}
