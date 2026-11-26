import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import { Checkbox, CheckboxGroup, type CheckboxSize } from "@/registry/ui/checkbox";
import { ConditionalCase, ControlledCase, ControlledGroupCase, FormCase, SelectAllCase, StuckIndeterminateCase } from "./cases";

/**
 * Test fixture (not in the nav, not indexed): every Checkbox size x state x slot, one per
 * [data-case] cell, plus groups, long labels and behaviour, for tests/checkbox.test.mjs and the
 * review screenshots. Hover and focus-visible are driven by the test with a real pointer and keyboard.
 */
export const metadata: Metadata = { title: "Checkbox fixtures", robots: { index: false } };

const SIZES: CheckboxSize[] = ["sm", "md"];
const STATES = [
  { id: "unchecked", checked: false, disabled: false, invalid: false },
  { id: "checked", checked: true, disabled: false, invalid: false },
  { id: "indeterminate", checked: "indeterminate", disabled: false, invalid: false },
  { id: "unchecked-disabled", checked: false, disabled: true, invalid: false },
  { id: "checked-disabled", checked: true, disabled: true, invalid: false },
  { id: "indeterminate-disabled", checked: "indeterminate", disabled: true, invalid: false },
  { id: "unchecked-invalid", checked: false, disabled: false, invalid: true },
  { id: "checked-invalid", checked: true, disabled: false, invalid: true },
] as const;

export default function CheckboxFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Checkbox fixtures</h1>
      {SIZES.map((size) => (
        <section key={size} aria-label={`Size ${size}`} className="grid max-w-measure-narrow">
          {STATES.map((st) => (
            <div key={st.id} data-case={`${size}-${st.id}`}>
              <Checkbox
                size={size}
                defaultChecked={st.checked}
                disabled={st.disabled}
                invalid={st.invalid || undefined}
                label={`Old-age pension (${size}, ${st.id})`}
                description="Paid each month from the age of 60"
              />
            </div>
          ))}
          <div data-case={`${size}-no-description`}>
            <Checkbox size={size} label={`Maternity leave benefit (${size})`} />
          </div>
          <div data-case={`${size}-bare`}>
            <Checkbox size={size} aria-label={`Select Uwase Aline (${size})`} />
          </div>
          <div data-case={`${size}-bare-checked`}>
            <Checkbox size={size} aria-label={`Select Mugisha Eric (${size})`} defaultChecked />
          </div>
          <div data-case={`${size}-bare-disabled`}>
            <Checkbox size={size} aria-label={`Select Ingabire Diane (${size})`} disabled />
          </div>
          <div data-case={`${size}-bare-checked-disabled`}>
            <Checkbox size={size} aria-label={`Select Habimana Jean (${size})`} defaultChecked disabled />
          </div>
        </section>
      ))}

      <section aria-label="Single checkbox with an error" className="grid max-w-measure-narrow">
        <div data-case="required-error">
          <Checkbox
            label="I confirm that the information I have given is correct"
            description="Giving false information can stop your benefit"
            required
            error="Confirm that the information is correct to continue"
          />
        </div>
        <div data-case="required">
          <Checkbox label="I agree to share my medical records with King Faisal Hospital" required />
        </div>
      </section>

      <section aria-label="Size parity" className="grid gap-16">
        <div data-case="parity" className="flex flex-wrap items-center gap-16">
          <Button size="md">Continue</Button>
          <Checkbox label="Remember this device" />
          <Checkbox size="sm" label="Remember this device (sm)" />
        </div>
      </section>

      <section aria-label="Groups" className="grid max-w-measure-narrow gap-24">
        <div data-case="group">
          <CheckboxGroup legend="Which documents have you attached?" hint="Select all that apply" name="documents" defaultValue={["id"]}>
            <Checkbox value="id" label="Copy of national ID" />
            <Checkbox value="birth" label="Birth certificate of the child" description="Issued by the sector office" />
            <Checkbox value="medical" label="Medical certificate" />
          </CheckboxGroup>
        </div>
        <div data-case="group-error">
          <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" error="Select at least one benefit, or select None of these" required>
            <Checkbox value="pension" label="Old-age pension" />
            <Checkbox value="maternity" label="Maternity leave benefit" />
            <Checkbox value="none" label="None of these" exclusive />
          </CheckboxGroup>
        </div>
        <div data-case="group-sm">
          <CheckboxGroup legend="Show contributions" size="sm" defaultValue={["paid"]}>
            <Checkbox value="paid" label="Paid" />
            <Checkbox value="overdue" label="Overdue" />
          </CheckboxGroup>
        </div>
        <div data-case="group-disabled">
          <CheckboxGroup legend="Statements we send you" hint="Your employer manages these for you" disabled defaultValue={["monthly"]}>
            <Checkbox value="monthly" label="Monthly contribution statement" />
            <Checkbox value="yearly" label="Yearly pension statement" />
          </CheckboxGroup>
        </div>
        <div data-case="group-controlled">
          <ControlledGroupCase />
        </div>
      </section>

      <section aria-label="Long labels" className="grid gap-8">
        <div data-case="long-rw" lang="rw">
          <Checkbox
            label="Nemeza ko amakuru natanze ari ukuri kandi ko nzamenyesha RSSB igihe cyose hari ikintu gihindutse"
            description="Gutanga amakuru atari yo bishobora gutuma uhagarikirwa inyungu zawe"
          />
        </div>
        <div data-case="long-fr" lang="fr">
          <Checkbox
            size="sm"
            label="Je confirme que les informations fournies sont exactes et j'informerai la RSSB de tout changement"
            description="Des informations inexactes peuvent entraîner la suspension de vos prestations"
          />
        </div>
      </section>

      <section aria-label="Behaviour" className="grid max-w-measure-narrow gap-8">
        <div data-case="controlled">
          <ControlledCase />
        </div>
        <div data-case="stuck-indeterminate">
          <StuckIndeterminateCase />
        </div>
        <div data-case="select-all">
          <SelectAllCase />
        </div>
        <div data-case="form">
          <FormCase />
        </div>
        <div data-case="conditional">
          <ConditionalCase />
        </div>
      </section>
    </main>
  );
}
