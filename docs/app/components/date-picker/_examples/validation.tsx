"use client";

import * as React from "react";
import { DatePicker } from "@/registry/ui/date-picker";

export function TypedValidation() {
  return <DatePicker label="Date of employment" hint="Type 31/02/2026, then leave the box" required />;
}
