import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import { Fieldset, FieldTextProvider } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { Select, SelectGroup, SelectItem, SelectSeparator, type SelectProps } from "@/registry/ui/select";
import { DISTRICTS } from "../_examples/places";
import { SubmitFixture } from "./submit";
import "../states.css";

/**
 * Test fixture (not in the nav, not indexed): every Select size x state x slot, one per [data-case]
 * cell (the groups slot with a SelectSeparator; the open list is checked on fx-district and fx-groups), for tests/select.test.mjs and review screenshots. Hover and focus are driven by the test with
 * a real pointer and keyboard; the "forced" row draws them statically for screenshots.
 */
export const metadata: Metadata = { title: "Select fixtures", robots: { index: false } };

const SIZES = ["sm", "md", "lg"] as const;
const STATES = ["placeholder", "filled", "error", "disabled"] as const;
const SLOTS = ["plain", "leading-icon", "groups"] as const;

function stateProps(state: (typeof STATES)[number]): Partial<SelectProps> {
  switch (state) {
    case "filled":
      return { defaultValue: "Huye" };
    case "error":
      return { error: "Select the district you live in" };
    case "disabled":
      return { defaultValue: "Huye", disabled: true };
    default:
      return {};
  }
}

const districts = DISTRICTS.map((d) => (
  <SelectItem key={d} value={d}>
    {d}
  </SelectItem>
));
const grouped = (
  <>
    <SelectGroup label="City of Kigali">
      {["Gasabo", "Kicukiro", "Nyarugenge"].map((d) => (
        <SelectItem key={d} value={d}>
          {d}
        </SelectItem>
      ))}
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup label="Southern Province">
      {["Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"].map((d) => (
        <SelectItem key={d} value={d}>
          {d}
        </SelectItem>
      ))}
    </SelectGroup>
  </>
);

const fr = { optional: "(Facultatif)", errorPrefix: "Erreur :" };

export default function SelectFixtures() {
  return (
    <main id="main" className="flex flex-col gap-40 py-24">
      <h1 className="text-heading-4 text-primary">Select fixtures</h1>

      <section aria-label="Size parity" className="grid gap-16">
        {SIZES.map((s) => (
          <div key={s} data-case={`parity-${s}`} className="flex flex-wrap items-end gap-8">
            <Select size={s} label="District" hideNecessity placeholder="Select a district" className="min-w-0 flex-1">
              {districts}
            </Select>
            <Input size={s} label="Member ID" hideNecessity inputMode="numeric" className="min-w-0 flex-1" />
            <Button size={s}>Find branches</Button>
          </div>
        ))}
      </section>

      <section aria-label="Keyboard" data-case="tab-order" className="grid gap-16 sm:grid-cols-2">
        <Select id="fx-district" label="District" hint="Where you live now" required placeholder="Select a district" name="district">
          {districts}
        </Select>
        <Select id="fx-disabled" label="District of the branch" disabled placeholder="Select a district" name="branchDistrict">
          {districts}
        </Select>
        <Select id="fx-error" label="Reason the employee left" hint="As written in the termination letter" required placeholder="Select a reason" error="Select why the employee left">
          <SelectItem value="resigned">Resigned</SelectItem>
          <SelectItem value="contract-ended">Contract ended</SelectItem>
          <SelectItem value="dismissed">Dismissed</SelectItem>
          <SelectItem value="redundancy">Made redundant</SelectItem>
          <SelectItem value="retired">Retired</SelectItem>
          <SelectItem value="ill-health">Left for ill health</SelectItem>
          <SelectItem value="died">Died</SelectItem>
          <SelectItem value="employer-closed">The business closed</SelectItem>
        </Select>
        <Select id="fx-optional" label="Highest level of education" placeholder="Select a level" name="education">
          <SelectItem value="none">No formal education</SelectItem>
          <SelectItem value="primary">Primary school</SelectItem>
          <SelectItem value="lower-secondary">Lower secondary school</SelectItem>
          <SelectItem value="upper-secondary">Upper secondary school</SelectItem>
          <SelectItem value="tvet">Technical or vocational certificate</SelectItem>
          <SelectItem value="diploma">Diploma</SelectItem>
          <SelectItem value="bachelor">Bachelor's degree</SelectItem>
          <SelectItem value="master">Master's degree</SelectItem>
        </Select>
        <Select id="fx-groups" label="District by province" placeholder="Select a district" name="groupedDistrict">
          {grouped}
          <SelectItem value="none-listed" disabled>
            Another district
          </SelectItem>
        </Select>
        <div className="flex items-end">
          <Button id="fx-after">Save details</Button>
        </div>
      </section>

      <section aria-label="Form submit" data-case="submit">
        <SubmitFixture />
      </section>

      <section aria-label="Long text" data-case="long" className="grid max-w-measure-narrow gap-16">
        <FieldTextProvider text={fr}>
          <div lang="fr" className="grid gap-16">
            <Select
              id="fx-long"
              label="Banque sur laquelle votre pension de vieillesse est versée chaque mois"
              hint="Le compte doit être à votre nom et ouvert dans une banque au Rwanda"
              required
              placeholder="Sélectionnez une banque"
              error="Sélectionnez la banque sur laquelle votre pension doit être versée"
            >
              <SelectItem value="bk">Bank of Kigali</SelectItem>
              <SelectItem value="bpr">BPR Bank Rwanda</SelectItem>
              <SelectItem value="equity">Equity Bank Rwanda</SelectItem>
            </Select>
          </div>
        </FieldTextProvider>
        <Select id="fx-long-option" label="Benefit you are claiming" required defaultValue="occupational-hazards">
          <SelectItem value="old-age-pension">Old-age pension: a monthly payment when you retire</SelectItem>
          <SelectItem value="occupational-hazards">Occupational hazards: compensation for an injury or illness caused by work</SelectItem>
          <SelectItem value="maternity">Maternity leave benefit: pay while you are on maternity leave</SelectItem>
        </Select>
      </section>

      <section aria-label="Fieldset" data-case="fieldset" className="grid gap-16 sm:grid-cols-2">
        <Fieldset id="fx-period" legend="Contribution period" hint="The month and year the salaries were earned" required error="Select the year of the contribution period">
          <div className="grid grid-cols-2 gap-16">
            <Select id="fx-period-month" label="Month" placeholder="Select a month" defaultValue="3" invalid={false}>
              {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m, i) => (
                <SelectItem key={m} value={String(i + 1)}>
                  {m}
                </SelectItem>
              ))}
            </Select>
            <Select id="fx-period-year" label="Year" placeholder="Select a year">
              {["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019"].map((y) => (
                <SelectItem key={y} value={y}>
                  {y}
                </SelectItem>
              ))}
            </Select>
          </div>
        </Fieldset>
        <Fieldset id="fx-address" legend="Home address" disabled>
          <Select id="fx-address-district" label="District" defaultValue="Gasabo">
            {districts}
          </Select>
        </Fieldset>
      </section>

      <section aria-label="Forced hover and focus" className="grid gap-16 p-8 sm:grid-cols-3">
        {(["hover", "focus"] as const).map((f) => (
          <div key={f} data-force-field={f} data-case={`forced-${f}`}>
            <Select label="District" required placeholder="Select a district" defaultValue="Huye">
              {districts}
            </Select>
          </div>
        ))}
        <div data-force-field="focus" data-case="forced-focus-error">
          <Select label="District" required placeholder="Select a district" error="Select the district you live in">
            {districts}
          </Select>
        </div>
      </section>

      {SIZES.map((s) => (
        <section key={s} aria-label={`Size ${s}`} className="grid gap-24">
          <h2 className="text-feature-bold text-primary">Size {s}</h2>
          {STATES.map((state) => (
            <div key={state} className="grid gap-16 sm:grid-cols-3">
              {SLOTS.map((slot) => (
                <div key={slot} data-case={`${s}-${state}-${slot}`} data-size={s} data-state={state} data-slot={slot} className="min-w-0">
                  <Select
                    size={s}
                    label="District"
                    required
                    placeholder="Select a district"
                    hint={state === "error" ? undefined : "Where you live now"}
                    leadingIcon={slot === "leading-icon" ? "location" : undefined}
                    {...stateProps(state)}
                  >
                    {slot === "groups" ? grouped : districts}
                  </Select>
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
