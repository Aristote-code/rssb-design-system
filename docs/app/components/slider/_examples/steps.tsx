"use client";
import { Slider } from "@/registry/ui/slider";

/* marks: a dot at every step when the steps are few. */
export function Steps() {
  return <Slider label="Pain level" hint="0 is no pain, 10 the worst you can imagine." defaultValue={4} min={0} max={10} marks={[{ value: 0, label: "0" }, ...Array.from({ length: 9 }, (_, k) => ({ value: k + 1 })), { value: 10, label: "10" }]} required />;
}
