"use client";
import { Slider } from "@/registry/ui/slider";

/** Test fixture (not in the nav, not indexed): single, range, fields, tooltip, marks, error, disabled and French, one per [data-case] cell, for tests/slider.test.mjs. */
export default function SliderFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Slider fixtures</h1>
      <div data-case="single">
        <Slider label="Rate" defaultValue={5} min={0} max={20} step={0.5} formatValue={(v) => `${v}%`} name="rate" required />
      </div>
      <div data-case="range">
        <Slider label="Age" defaultValue={[18, 65]} min={0} max={100} formatValue={(v) => `${v} years`} hideNecessity />
      </div>
      <div data-case="input">
        <Slider label="Rate with field" defaultValue={7.5} min={0} max={20} step={0.5} input unit="%" valueLabel="none" required />
      </div>
      <div data-case="range-input">
        <Slider label="Age with fields" defaultValue={[25, 40]} min={18} max={80} input unit="years" valueLabel="none" hideNecessity />
      </div>
      <div data-case="tooltip">
        <Slider label="Distance" defaultValue={10} min={1} max={50} valueLabel="tooltip" formatValue={(v) => `${v} km`} hideNecessity />
      </div>
      <div data-case="marks">
        <Slider label="Pain level" defaultValue={4} min={0} max={10} marks={[{ value: 0, label: "0" }, { value: 5, label: "5" }, { value: 10, label: "10" }]} required />
      </div>
      <div data-case="error">
        <Slider label="Rate in error" defaultValue={0} max={20} error="Choose a rate of at least 1%" required />
      </div>
      <div data-case="disabled">
        <Slider label="Share" hint="Set by the court order." defaultValue={50} disabled required />
      </div>
      <div data-case="fr" lang="fr">
        <Slider label="Âge des personnes à charge" defaultValue={[0, 25]} min={0} max={30} input unit="ans" valueLabel="none" text={{ range: (a, b) => `${a} à ${b}` }} hideNecessity />
      </div>
    </main>
  );
}
