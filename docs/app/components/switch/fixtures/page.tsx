import type { Metadata } from "next";
import { Switch, SwitchGroup, type SwitchSize } from "@/registry/ui/switch";
import { ControlledCase, FormCase, SavingCase } from "./cases";

/**
 * Test fixture (not in the nav, not indexed): every Switch size x state x position, one per
 * [data-case] cell, for tests/switch.test.mjs and the review screenshots. Hover, pressed and
 * focus-visible are driven by the test with a real pointer and keyboard.
 */
export const metadata: Metadata = { title: "Switch fixtures", robots: { index: false } };

const SIZES: SwitchSize[] = ["sm", "md"];
const STATES = [
  { id: "off", checked: false, disabled: false, loading: false },
  { id: "on", checked: true, disabled: false, loading: false },
  { id: "off-disabled", checked: false, disabled: true, loading: false },
  { id: "on-disabled", checked: true, disabled: true, loading: false },
  { id: "on-loading", checked: true, disabled: false, loading: true },
] as const;

export default function SwitchFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Switch fixtures</h1>
      {SIZES.map((size) => (
        <section key={size} aria-label={`Size ${size}`} className="grid max-w-measure-narrow gap-8">
          {STATES.map((st) => (
            <div key={st.id} data-case={`${size}-${st.id}`}>
              <Switch
                size={size}
                defaultChecked={st.checked}
                disabled={st.disabled}
                loading={st.loading}
                label={`SMS reminders (${size}, ${st.id})`}
                description="We text you 3 days before each contribution is due"
              />
            </div>
          ))}
          <div data-case={`${size}-start`}>
            <Switch size={size} labelPosition="start" label={`Show amounts in RWF (${size})`} />
          </div>
          <div data-case={`${size}-no-description`}>
            <Switch size={size} label={`Email statements every month (${size})`} />
          </div>
        </section>
      ))}
      <section aria-label="Long labels" className="grid gap-8">
        <div data-case="long-rw" lang="rw">
          <Switch
            label="Ubutumwa bugufi bukwibutsa mbere y'uko igihe cyo gutanga umusanzu wawe kigera, kugira ngo utazacikwa"
            description="Tuzakoherereza ubutumwa bugufi iminsi itatu mbere y'uko umusanzu wawe ugera ku gihe cyo kwishyurwa"
          />
        </div>
        <div data-case="long-fr" lang="fr">
          <Switch
            size="sm"
            label="Rappels par SMS avant chaque échéance de cotisation, envoyés au numéro enregistré sur votre compte"
            description="Nous vous envoyons un SMS trois jours avant la date limite de chaque cotisation mensuelle"
          />
        </div>
      </section>
      <section aria-label="Groups" className="grid max-w-measure-narrow gap-24">
        <div data-case="group">
          <SwitchGroup legend="Reminders" hint="Changes are saved as you make them">
            <Switch label="SMS reminders" description="3 days before each due date" defaultChecked />
            <Switch label="Email reminders" size="md" labelPosition="end" />
            <Switch label="Reminders in the RSSB app" />
          </SwitchGroup>
        </div>
        <div data-case="group-sm-start">
          <SwitchGroup legend="Display (sm, start)" size="sm" labelPosition="start">
            <Switch label="Show amounts in RWF" size="md" defaultChecked />
            <Switch label="Larger text" />
          </SwitchGroup>
        </div>
        <div data-case="group-disabled">
          <SwitchGroup legend="Employer alerts" hint="Your employer manages these settings" disabled>
            <Switch label="Declaration due" defaultChecked />
            <Switch label="Payment received" />
          </SwitchGroup>
        </div>
      </section>
      <section aria-label="Behaviour" className="grid max-w-measure-narrow gap-8">
        <div data-case="controlled">
          <ControlledCase />
        </div>
        <div data-case="form">
          <FormCase />
        </div>
        <div data-case="saving">
          <SavingCase />
        </div>
      </section>
    </main>
  );
}
