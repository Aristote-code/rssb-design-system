"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function DisabledPhone() {
  return (
    <div className="flex flex-col gap-8">
      <PhoneInput label="Registered mobile number" defaultValue="+250788123456" disabled />
      <p className="m-0 text-caption-regular text-muted">To change it, visit an RSSB branch with your ID.</p>
    </div>
  );
}
