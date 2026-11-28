"use client";

import { useState } from "react";
import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Personal details" },
  { label: "Employment history" },
  { label: "Bank account" },
  { label: "Documents" },
  { label: "Review and submit" },
];

export function GoBackToAStep() {
  const [current, setCurrent] = useState(4);
  return <Stepper layout="full" steps={steps} current={current} onStepSelect={setCurrent} text={{ label: "Invalidity pension steps" }} className="w-full" />;
}
