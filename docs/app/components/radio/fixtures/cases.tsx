"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { FieldTextProvider } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup, type RadioSize } from "@/registry/ui/radio";

const SIZES: RadioSize[] = ["sm", "md"];
const STATES = ["default", "checked", "error", "error-checked", "disabled", "disabled-checked", "option-disabled"] as const;

function StateCase({ size, state }: { size: RadioSize; state: (typeof STATES)[number] }) {
  const checked = state.endsWith("checked") && state !== "option-disabled";
  return (
    <div data-case={`${size}-${state}`}>
      <RadioGroup
        legend={`Payment method (${size}, ${state})`}
        hint="You can change this later"
        name={`fx-${size}-${state}`}
        size={size}
        required
        defaultValue={checked ? "bank" : undefined}
        error={state.startsWith("error") ? "Select a payment method" : undefined}
        disabled={state.startsWith("disabled")}
      >
        <Radio value="bank" label="Bank account" description="Paid on the 25th" />
        <Radio value="momo" label="Mobile money" disabled={state === "option-disabled"} />
        <Radio value="cash" label="Collect at a branch" />
      </RadioGroup>
    </div>
  );
}

function Controlled() {
  const [value, setValue] = React.useState("");
  const [calls, setCalls] = React.useState(0);
  return (
    <div data-case="controlled" data-value={value} data-calls={calls}>
      <RadioGroup
        legend="Statement period"
        name="fx-controlled"
        value={value}
        onValueChange={(next) => {
          setValue(next);
          setCalls((c) => c + 1);
        }}
      >
        <Radio value="3m" label="Last 3 months" />
        <Radio value="6m" label="Last 6 months" />
        <Radio value="12m" label="Last 12 months" />
      </RadioGroup>
    </div>
  );
}

function FormCase() {
  const [data, setData] = React.useState("");
  const ref = React.useRef<HTMLFormElement>(null);
  return (
    <div data-case="form">
      <form ref={ref} noValidate onSubmit={(event) => event.preventDefault()} className="grid gap-16">
        <RadioGroup legend="Contact method" name="contact" required>
          <Radio value="sms" label="Text message" />
          <Radio
            value="email"
            label="Email"
            reveal={<Input label="Email address" name="contactEmail" type="email" defaultValue="uwase@example.rw" />}
          />
        </RadioGroup>
        <div className="flex flex-wrap items-center gap-8">
          <Button type="button" variant="outline" data-testid="read-form" onClick={() => setData(new URLSearchParams(new FormData(ref.current!) as unknown as string).toString())}>
            Read form data
          </Button>
          <output data-testid="form-data">{data}</output>
        </div>
      </form>
    </div>
  );
}

export function RadioCases() {
  return (
    <main id="main" className="flex flex-col gap-40 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Radio fixtures</h1>

      {SIZES.map((size) => (
        <section key={size} aria-label={`Size ${size}`} className="grid gap-24 sm:grid-cols-2 lg:grid-cols-3">
          {STATES.map((state) => (
            <StateCase key={state} size={size} state={state} />
          ))}
        </section>
      ))}

      <section aria-label="Behaviour" className="grid gap-24 sm:grid-cols-2">
        <div data-case="keyboard">
          <RadioGroup legend="Claim type" name="fx-keyboard">
            <Radio value="maternity" label="Maternity leave" />
            <Radio value="injury" label="Work injury" disabled />
            <Radio value="pension" label="Old-age pension" />
            <Radio value="refund" label="Refund" />
          </RadioGroup>
        </div>
        <Controlled />
        <FormCase />
        {/* A follow-up is its own question (FieldsetReset): its field keeps its own necessity word
            and does not take the group's error; a disabled group still fades it. */}
        <div data-case="reveal-reset">
          <RadioGroup legend="Where should we send your refund?" name="fx-reveal-reset" required defaultValue="momo" error="Select where we should send your refund">
            <Radio value="momo" label="Mobile money" reveal={<Input id="fx-reveal-momo" label="Mobile money number" name="fxMomo" type="tel" required />} />
            <Radio value="bank" label="Bank account" reveal={<Input id="fx-reveal-bank" label="Account number" name="fxAccount" inputMode="numeric" />} />
          </RadioGroup>
        </div>
        <div data-case="reveal-disabled">
          <RadioGroup legend="Where should we send your refund? (locked)" name="fx-reveal-disabled" required defaultValue="momo" disabled hint="Refunds are paused while your claim is checked">
            <Radio value="momo" label="Mobile money" reveal={<Input id="fx-reveal-locked" label="Mobile money number" name="fxMomoLocked" type="tel" defaultValue="0788 123 456" required />} />
            <Radio value="bank" label="Bank account" />
          </RadioGroup>
        </div>
        <div data-case="horizontal">
          <RadioGroup legend="Do you have dependants?" name="fx-horizontal" orientation="horizontal">
            <Radio value="yes" label="Yes" />
            <Radio value="no" label="No" />
          </RadioGroup>
        </div>
        <div data-case="horizontal-three">
          <RadioGroup legend="Payment frequency" name="fx-horizontal-three" orientation="horizontal">
            <Radio value="1" label="Every month" />
            <Radio value="3" label="Every 3 months" />
            <Radio value="12" label="Once a year" />
          </RadioGroup>
        </div>
        <div data-case="parity" className="flex flex-wrap items-start gap-16">
          <RadioGroup legend="Show" name="fx-parity" size="sm" hideNecessity orientation="horizontal" defaultValue="all">
            <Radio value="all" label="All" />
            <Radio value="mine" label="Mine" />
          </RadioGroup>
          <Button size="md" variant="outline">
            Export
          </Button>
        </div>
      </section>

      <section aria-label="Long labels" className="grid gap-24">
        <div data-case="long-fr">
          <FieldTextProvider text={{ required: "(obligatoire)", optional: "(facultatif)", errorPrefix: "Erreur :" }}>
            <div lang="fr">
              <RadioGroup
                legend="Comment souhaitez-vous recevoir votre pension de vieillesse chaque mois ?"
                hint="Vous pourrez modifier ce choix plus tard dans votre profil de membre"
                error="Sélectionnez la manière dont vous souhaitez recevoir votre pension"
                name="fx-long-fr"
                required
              >
                <Radio value="bank" label="Sur un compte bancaire ouvert à votre nom auprès d'une banque agréée au Rwanda" description="Versée le 25 de chaque mois, sans frais de transfert pour vous" />
                <Radio value="momo" label="Par Mobile Money (MTN ou Airtel), sur le numéro enregistré à votre nom" />
              </RadioGroup>
            </div>
          </FieldTextProvider>
        </div>
        <div data-case="long-rw" lang="rw">
          <RadioGroup legend="Ni gute wifuza guhabwa pansiyo yawe y'izabukuru buri kwezi?" name="fx-long-rw" orientation="horizontal">
            <Radio value="yes" label="Yego, kuri konti ya banki iri mu mazina yanjye bwite" />
            <Radio value="no" label="Oya" />
          </RadioGroup>
        </div>
      </section>
    </main>
  );
}
