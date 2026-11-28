"use client";

import { useState } from "react";
import { SectionNav } from "@/registry/ui/section-nav";

const ITEMS = [
  { id: "ctl-applicant", label: "Applicant" },
  { id: "ctl-employment", label: "Employment history" },
  { id: "ctl-bank", label: "Bank account" },
];

export function FollowCurrent() {
  const [current, setCurrent] = useState("ctl-applicant");
  return (
    <div className="flex flex-col gap-12">
      <SectionNav layout="vertical" label="Application sections" items={ITEMS} current={current} onCurrentChange={setCurrent} className="w-sidenav-width" />
      <p className="m-0 text-caption-regular text-secondary">Reading: {ITEMS.find((i) => i.id === current)?.label}</p>
    </div>
  );
}
