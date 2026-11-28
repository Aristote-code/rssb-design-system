"use client";
import { Slider } from "@/registry/ui/slider";

/* Error and disabled. */
export function States() {
  return (
    <div className="flex flex-col gap-32">
      <Slider label="Voluntary contribution rate" defaultValue={0} min={0} max={20} formatValue={(v) => `${v}%`} error="Choose a rate of at least 1%, or turn voluntary contributions off" required />
      <Slider label="Pension share for your spouse" hint="Set by the court order on file." defaultValue={50} formatValue={(v) => `${v}%`} disabled required />
    </div>
  );
}
