import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import { Fieldset, FieldTextProvider } from "@/registry/ui/field";
import { Input, type InputProps } from "@/registry/ui/input";
import "../states.css";
import { SuccessToggle } from "./success-toggle";

/**
 * Test fixture (not in the nav, not indexed): every Input size x state x slot, one per [data-case]
 * cell, for tests/input.test.mjs and review screenshots. Hover and focus are driven by the test with
 * a real pointer and keyboard; the "forced" row draws them statically for screenshots.
 */
export const metadata: Metadata = { title: "Input fixtures", robots: { index: false } };

const SIZES = ["sm", "md", "lg"] as const;
const STATES = ["default", "filled", "error", "success", "disabled", "readonly"] as const;
const SLOTS = ["plain", "leading-icon", "leading-text", "trailing-text", "trailing-icon", "password", "all"] as const;

function stateProps(state: (typeof STATES)[number]): Partial<InputProps> {
  switch (state) {
    case "filled":
      return { defaultValue: "40021734" };
    case "error":
      return { defaultValue: "4002173", error: "Enter your member ID as it appears on your card: 8 digits" };
    case "success":
      return { defaultValue: "40021734", success: "Found in the RSSB member register" };
    case "disabled":
      return { defaultValue: "40021734", disabled: true };
    case "readonly":
      return { defaultValue: "40021734", readOnly: true };
    default:
      return {};
  }
}

function slotProps(slot: (typeof SLOTS)[number]): Partial<InputProps> & { label: string } {
  switch (slot) {
    case "leading-icon":
      return { label: "Phone number", leadingIcon: "call", type: "tel" };
    case "leading-text":
      return { label: "Amount in RWF", leadingText: "RWF", inputMode: "numeric" };
    case "trailing-text":
      return { label: "Contribution amount in RWF", trailingText: "RWF", inputMode: "numeric" };
    case "trailing-icon":
      return { label: "Health facility", trailingIcon: "hospital" };
    case "password":
      return { label: "Password", type: "password" };
    case "all":
      return { label: "Monthly salary in RWF", leadingIcon: "money", trailingText: "RWF", inputMode: "numeric" };
    default:
      return { label: "Member ID", inputMode: "numeric" };
  }
}

const fr = { optional: "(Facultatif)", errorPrefix: "Erreur :", show: "Afficher", hide: "Masquer", showPassword: "Afficher le mot de passe", hidePassword: "Masquer le mot de passe", passwordShown: "Votre mot de passe est affiché", passwordHidden: "Votre mot de passe est masqué" };

export default function InputFixtures() {
  return (
    <main id="main" className="flex flex-col gap-40 py-24">
      <h1 className="text-heading-4 text-primary">Input fixtures</h1>

      <section aria-label="Size parity" className="grid gap-16">
        {SIZES.map((s) => (
          <div key={s} data-case={`parity-${s}`} className="flex items-end gap-8">
            <Input size={s} label="Member ID" hideNecessity inputMode="numeric" className="min-w-0 flex-1" />
            <Button size={s}>Find member</Button>
          </div>
        ))}
      </section>

      <section aria-label="Keyboard" data-case="tab-order" className="grid gap-16 sm:grid-cols-2">
        <Input id="fx-member" label="Member ID" hint="8 digits, on your RSSB membership card" required inputMode="numeric" />
        <Input id="fx-password" label="Password" required type="password" defaultValue="Kigali2026" autoComplete="current-password" />
        <Input id="fx-disabled" label="Mobile money number" type="tel" disabled defaultValue="0788123456" />
        <Input id="fx-readonly" label="Employer" readOnly defaultValue="Bank of Kigali" />
        <Input id="fx-error" label="National ID number" hint="The 16 digits on your national ID" required inputMode="numeric" defaultValue="11985801234567" error="Enter all 16 digits of your national ID" />
        <Input id="fx-optional" label="Email address" type="email" autoComplete="email" />
        <div className="flex items-end">
          <Button id="fx-after">Save details</Button>
        </div>
      </section>

      <section aria-label="Success and copy" data-case="success-copy" className="grid gap-16 sm:grid-cols-2">
        <Input id="fx-success" label="National ID number" hint="16 digits, as on the ID card" required inputMode="numeric" defaultValue="1 1990 8 0012345 0 12" trailingIcon="personalcard" success="Matches the national ID register: Ineza Julie" />
        <Input id="fx-success-error" label="National ID number" hint="16 digits, as on the ID card" required inputMode="numeric" defaultValue="1 1990 8 0012345 0" success="Matches the national ID register" error="Enter all 16 digits of your national ID" />
        <SuccessToggle />
        <Input id="fx-copy" label="Payment reference" hint="Write it in the description of your bank transfer" readOnly copyable defaultValue="PAY-2026-11-03318" />
        <Input id="fx-copy-sm" size="sm" label="USSD code" readOnly copyable defaultValue="*876#" />
        <Input id="fx-copy-editable" label="Reference" copyable defaultValue="PAY-2026-11-03318" />
      </section>

      <section aria-label="Long translated label" data-case="long-label" className="grid gap-16">
        <FieldTextProvider text={fr}>
          <div lang="fr" className="grid gap-16">
            <Input
              id="fx-long"
              label="Numéro d'identification de l'employeur auprès de l'Office rwandais des recettes"
              hint="Le numéro à neuf chiffres figurant sur votre certificat d'enregistrement fiscal délivré par l'administration"
              required
              inputMode="numeric"
              error="Saisissez les neuf chiffres du numéro d'identification de l'employeur"
            />
            <Input id="fx-long-password" label="Mot de passe" required type="password" />
          </div>
        </FieldTextProvider>
      </section>

      <section aria-label="Fieldset" data-case="fieldset" className="grid gap-16 sm:grid-cols-2">
        <Fieldset id="fx-dob" legend="Date of birth" hint="For example, 27 3 1985" required error="Date of birth must include a year">
          <div className="grid grid-cols-3 gap-16">
            <Input id="fx-dob-day" label="Day" inputMode="numeric" defaultValue="27" invalid={false} />
            <Input id="fx-dob-month" label="Month" inputMode="numeric" defaultValue="3" invalid={false} />
            <Input id="fx-dob-year" label="Year" inputMode="numeric" />
          </div>
        </Fieldset>
        <Fieldset id="fx-address" legend="Home address" disabled>
          <div className="grid gap-16">
            <Input id="fx-address-district" label="District" defaultValue="Gasabo" />
          </div>
        </Fieldset>
      </section>

      <section aria-label="Forced hover and focus" className="grid gap-16 sm:grid-cols-3">
        {(["hover", "focus"] as const).map((f) => (
          <div key={f} data-force-field={f} data-case={`forced-${f}`}>
            <Input label="Member ID" required inputMode="numeric" defaultValue="40021734" />
          </div>
        ))}
        <div data-force-field="focus" data-case="forced-focus-error">
          <Input label="Member ID" required inputMode="numeric" defaultValue="4002173" error="Enter your member ID as it appears on your card: 8 digits" />
        </div>
      </section>

      {SIZES.map((s) => (
        <section key={s} aria-label={`Size ${s}`} className="grid gap-24">
          <h2 className="text-feature-bold text-primary">Size {s}</h2>
          {STATES.map((state) => (
            <div key={state} className="grid gap-16 sm:grid-cols-3">
              {SLOTS.map((slot) => (
                <div key={slot} data-case={`${s}-${state}-${slot}`} data-size={s} data-state={state} data-slot={slot} className="min-w-0">
                  <Input size={s} required hint={state === "error" ? undefined : "Hint text"} {...slotProps(slot)} {...stateProps(state)} />
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
