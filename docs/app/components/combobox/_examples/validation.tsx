"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Combobox } from "@/registry/ui/combobox";
import { BANK_OPTIONS } from "./banks";
import { DISTRICT_OPTIONS } from "./places";

export function PaymentDetails() {
  const [district, setDistrict] = React.useState("");
  const [bank, setBank] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const districtRef = React.useRef<HTMLInputElement>(null);
  const bankRef = React.useRef<HTMLInputElement>(null);
  const districtError = submitted && !district ? "Select the district of your nearest branch" : undefined;
  const bankError = submitted && !bank ? "Select the bank your pension is paid into" : undefined;

  return (
    <form
      noValidate
      className="grid gap-24"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        if (!district) return districtRef.current?.focus();
        if (!bank) return bankRef.current?.focus();
        setSaved(true);
      }}
    >
      <Combobox ref={districtRef} label="District of your nearest branch" required placeholder="Search districts" options={DISTRICT_OPTIONS} value={district} onValueChange={(v) => { setDistrict(v); setSaved(false); }} error={districtError} />
      <Combobox ref={bankRef} label="Bank" required placeholder="Search banks" options={BANK_OPTIONS} value={bank} onValueChange={(v) => { setBank(v); setSaved(false); }} error={bankError} />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Save payment details</Button>
        <p role="status" className="text-caption-regular text-success">
          {saved ? "Payment details saved" : ""}
        </p>
      </div>
    </form>
  );
}
