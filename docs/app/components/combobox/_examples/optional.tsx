"use client";

import { Combobox } from "@/registry/ui/combobox";
import { BANK_OPTIONS } from "./banks";

export function SecondBank() {
  return <Combobox label="Second bank" hint="Only if part of your pension goes to another bank" placeholder="Search banks" options={BANK_OPTIONS} />;
}
