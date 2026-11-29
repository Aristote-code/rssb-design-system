"use client";

import { IdNumberInput, checkIdNumber } from "@/registry/ui/id-number-input";

export function Errors() {
  return (
    <div className="flex flex-col gap-24">
      <IdNumberInput kind="national-id" required defaultValue="119908001234501" error={checkIdNumber("national-id", "119908001234501")} />
      <IdNumberInput kind="rssb-number" required defaultValue="1046701E5" error={checkIdNumber("rssb-number", "1046701E5")} />
      <IdNumberInput kind="employer-number" required defaultValue="" error={checkIdNumber("employer-number", "")} />
    </div>
  );
}
