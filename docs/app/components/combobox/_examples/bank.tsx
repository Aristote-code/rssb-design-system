"use client";

import { Combobox } from "@/registry/ui/combobox";
import { BANK_OPTIONS } from "./banks";

export function PensionBank() {
  return (
    <Combobox
      label="Bank"
      hint="The bank your pension is paid into"
      required
      leadingIcon="bank"
      placeholder="Search banks"
      name="bank"
      options={BANK_OPTIONS}
    />
  );
}
