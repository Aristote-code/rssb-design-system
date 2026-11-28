"use client";

import * as React from "react";
import { TagInput } from "@/registry/ui/tag-input";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function TagInputCases() {
  const [values, setValues] = React.useState(["uwase@example.rw"]);
  return (
    <div className="grid max-w-menu-max-width gap-32">
      <form data-testid="form" data-case="default" className="grid gap-8">
        <TagInput label="Email addresses" name="emails" max={3} value={values} onValueChange={setValues} normalize={(v) => v.trim().toLowerCase()} validate={(v) => (EMAIL.test(v) ? undefined : "Enter an email address like uwase@example.rw")} />
        <output data-testid="default-value">{values.join(",")}</output>
      </form>
      <div data-case="empty">
        <TagInput label="Keywords" placeholder="For example, pension" />
      </div>
      <div data-case="error">
        <TagInput label="Keywords" defaultValue={["pension"]} error="Add a keyword" />
      </div>
      <div data-case="disabled">
        <TagInput label="Keywords" defaultValue={["pension"]} disabled />
      </div>
      <div data-case="sizes" className="grid gap-16">
        {(["sm", "md", "lg"] as const).map((s) => (
          <TagInput key={s} data-size-case={s} size={s} label={`Keywords ${s}`} />
        ))}
      </div>
    </div>
  );
}
