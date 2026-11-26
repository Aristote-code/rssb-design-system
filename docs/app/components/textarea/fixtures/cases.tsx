"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Fieldset, FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { Textarea, type TextareaProps } from "@/registry/ui/textarea";

/* Client cases of the Textarea fixtures: the forms (submit, reset), the controlled textarea and the
   translated count words (functions, so they live in a client component). */

const STATES = ["default", "filled", "error", "over", "disabled", "readonly"] as const;
const SLOTS = ["plain", "hint", "count", "all"] as const;
const LONG = "I slipped on the wet floor of the loading bay while carrying boxes and hurt my back.";

function stateProps(state: (typeof STATES)[number]): Partial<TextareaProps> {
  switch (state) {
    case "filled":
      return { defaultValue: LONG };
    case "error":
      return { defaultValue: "Hurt my back", error: "Say what you were doing and how you were hurt" };
    case "over":
      return { defaultValue: `${LONG} ${LONG}`, characterLimit: 100 };
    case "disabled":
      return { defaultValue: LONG, disabled: true };
    case "readonly":
      return { defaultValue: LONG, readOnly: true };
    default:
      return { placeholder: "For example, I slipped on a wet floor" };
  }
}

function slotProps(slot: (typeof SLOTS)[number]): Partial<TextareaProps> {
  switch (slot) {
    case "hint":
      return { hint: "Say what you were doing and what happened" };
    case "count":
      return { characterLimit: 100 };
    case "all":
      return { hint: "Say what you were doing and what happened", characterLimit: 100, required: true };
    default:
      return {};
  }
}

export function StateGrid() {
  return (
    <section aria-label="States by slot" className="grid gap-24 sm:grid-cols-2 lg:grid-cols-4">
      {STATES.flatMap((state) =>
        SLOTS.map((slot) => (
          <div key={`${state}-${slot}`} data-case={`${state}-${slot}`} className="min-w-0">
            <Textarea label={`What happened (${state}, ${slot})`} name={`${state}-${slot}`} {...slotProps(slot)} {...stateProps(state)} />
          </div>
        )),
      )}
    </section>
  );
}

export function KeyboardForm() {
  const [submits, setSubmits] = React.useState(0);
  return (
    <form
      noValidate
      data-case="tab-order"
      data-submits={submits}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmits((n) => n + 1);
      }}
      className="grid gap-16 sm:grid-cols-2"
    >
      <Textarea id="fx-reason" label="Reason for your appeal" hint="Say why you think the decision is wrong" required name="reason" />
      <Textarea id="fx-disabled" label="Officer's reply" hint="RSSB answers here once your appeal is reviewed" disabled defaultValue="Not answered yet" />
      <Textarea id="fx-readonly" label="Decision you are appealing" readOnly defaultValue="Claim CL-2026-00417 refused on 3 November 2026" />
      <Textarea
        id="fx-error"
        label="Description of what happened"
        hint="Say what you were doing and how you were hurt"
        required
        defaultValue="Hurt"
        error="Say what you were doing and how you were hurt"
      />
      <Textarea id="fx-optional" label="Anything else we should know" name="other" />
      <Input id="fx-after-input" label="Phone number" type="tel" autoComplete="tel" />
      <div className="flex items-end">
        <Button id="fx-submit" type="submit">
          Send appeal
        </Button>
      </div>
    </form>
  );
}

export function LimitCases() {
  const [value, setValue] = React.useState("Back pain since the fall");
  return (
    <section aria-label="Character limit" className="grid gap-24 sm:grid-cols-2">
      <div data-case="limit">
        <Textarea id="fx-limit" label="Message to RSSB" hint="Up to 20 characters" characterLimit={20} name="message" />
      </div>
      <div data-case="controlled">
        <Textarea id="fx-controlled" label="Symptoms" characterLimit={30} value={value} onChange={(event) => setValue(event.target.value)} />
        <p data-controlled-value className="sr-only">
          {value}
        </p>
      </div>
      <div data-case="threshold">
        <Textarea id="fx-threshold" label="Note on the record" hint="Up to 20 characters" characterLimit={20} countThreshold={0.5} name="note" />
      </div>
      <form data-case="reset" className="grid gap-8">
        <Textarea id="fx-reset" label="Complaint" characterLimit={40} defaultValue="Waited four hours" name="complaint" />
        <div className="flex">
          <Button id="fx-reset-button" type="reset" variant="outline">
            Clear the form
          </Button>
        </div>
      </form>
    </section>
  );
}

export function GrowCases() {
  return (
    <section aria-label="Height" className="grid gap-24 sm:grid-cols-2">
      <div data-case="grow">
        <Textarea id="fx-grow" label="Address details" hint="Grows from 2 to 5 lines" rows={2} maxRows={5} name="address" />
      </div>
      <div data-case="resize">
        <Textarea id="fx-resize" label="Notes" hint="Drag the corner to make it taller" name="notes" />
      </div>
    </section>
  );
}

const fr: Partial<FieldText> = {
  optional: "(Facultatif)",
  errorPrefix: "Erreur :",
  characterCount: (n, limit) => `${n.toLocaleString("fr")}/${limit.toLocaleString("fr")}`,
  charactersRemaining: (n) => `Il vous reste ${n} ${n <= 1 ? "caractère" : "caractères"}`,
  charactersTooMany: (n) => `Vous avez ${n} ${n <= 1 ? "caractère" : "caractères"} en trop`,
};

export function LongLabel() {
  return (
    <section aria-label="Long translated label" data-case="long-label" className="grid gap-16">
      <FieldTextProvider text={fr}>
        <div lang="fr" className="grid gap-16">
          <Textarea
            id="fx-long"
            label="Description détaillée des circonstances de l'accident survenu sur le lieu de travail"
            hint="Indiquez ce que vous faisiez, à quel endroit, à quelle heure et quelles parties du corps ont été blessées"
            error="La description des circonstances de l'accident doit comporter 1 000 caractères au maximum"
            required
            characterLimit={1000}
            defaultValue={"Je déchargeais un camion de ciment. ".repeat(30)}
            name="description"
          />
        </div>
      </FieldTextProvider>
    </section>
  );
}

export function InFieldset() {
  return (
    <Fieldset legend="Address" hint="For members without a street address" required error="Describe how to find your home" data-case="fieldset" id="fx-fieldset">
      <div className="grid gap-16">
        <Input id="fx-fs-village" label="Village" defaultValue="Rugarama" invalid={false} />
        <Textarea id="fx-fs-directions" label="Directions to your home" rows={3} />
      </div>
    </Fieldset>
  );
}
