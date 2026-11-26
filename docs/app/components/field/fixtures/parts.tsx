"use client";

import type { InputHTMLAttributes } from "react";
import { Field, FieldAction, FieldBox, FieldError, FieldHint, FieldLabel, fieldControlClasses, useFieldControl } from "@/registry/ui/field";

/* A control built the way RSSB controls are: id, aria and state from the Field around it. */
function Control(props: InputHTMLAttributes<HTMLInputElement>) {
  const field = useFieldControl()!;
  return (
    <FieldBox invalid={field.invalid} disabled={field.disabled} readOnly={field.readOnly}>
      <input
        {...props}
        id={field.id}
        required={field.required || undefined}
        aria-required={field.required || undefined}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
        className={fieldControlClasses()}
      />
    </FieldBox>
  );
}

/* The native element in a bare FieldBox, forwarding its props as an RSSB control does. */
function Native(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={fieldControlClasses()} />;
}

/* The Field parts around native inputs (a client component: fieldControlClasses() is a client
   export of field.tsx). Test fixture only: product code uses the RSSB controls. */
export function FieldPartsFixtures() {
  return (
    <>
      <section aria-label="Field" className="grid gap-24 sm:grid-cols-2">
        <div data-case="field-required">
          <Field label="Member ID" hint="8 digits, on your RSSB membership card" required controlId="fx-field-required">
            <Control />
          </Field>
        </div>
        <div data-case="field-error">
          <Field label="National ID number" hint="The 16 digits on your national ID" error="Enter all 16 digits of your national ID" required controlId="fx-field-error">
            <Control />
          </Field>
        </div>
        <div data-case="field-optional">
          <Field label="Email address" hint="We send your statements here" controlId="fx-field-optional">
            <Control type="email" />
          </Field>
        </div>
        <div data-case="field-hidden-label">
          <Field label="Search members" hideLabel hideNecessity controlId="fx-field-hidden">
            <Control />
          </Field>
        </div>
        <div data-case="field-sizes" className="grid gap-8">
          {(["sm", "md", "lg"] as const).map((s) => (
            <FieldBox key={s} size={s} data-size={s} action={<FieldAction size={s} icon="close-circle" aria-label="Clear member ID" />}>
              <Native aria-label={`Member ID, ${s}`} defaultValue="40021734" />
            </FieldBox>
          ))}
        </div>
      </section>

      <section aria-label="Parts" className="grid gap-24 sm:grid-cols-2">
        <div data-case="parts" className="grid gap-4">
          <FieldLabel htmlFor="fx-parts" required>
            Phone number
          </FieldLabel>
          <FieldLabel htmlFor="fx-parts">Email address</FieldLabel>
          <FieldBox invalid>
            <Native id="fx-parts" aria-describedby="fx-parts-error" aria-invalid />
          </FieldBox>
          <FieldError id="fx-parts-error">Enter an email address with an @, like name@example.com</FieldError>
          <FieldHint id="fx-parts-hint">We send your statements here</FieldHint>
        </div>
      </section>

    </>
  );
}
