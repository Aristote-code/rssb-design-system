"use client";

import NextLink from "next/link";
import { useState } from "react";
import { PageHeader } from "@/registry/ui/page-header";

/** The back link kinds: a router link (backAs) and a step back (onBack), for tests/page-header.test.mjs. */
export function BackCases() {
  const [backs, setBacks] = useState(0);
  return (
    <>
      <div data-case="back-router">
        <PageHeader titleAs="h2" backHref="#claims" backAs={NextLink} backLabel="Claims" title="CLM-2026-0142" />
      </div>
      <div data-case="back-button">
        <PageHeader titleAs="h2" onBack={() => setBacks((n) => n + 1)} backLabel="Your bank" title="Account number" divider={false} />
        <output data-part="backs">{backs}</output>
      </div>
    </>
  );
}
