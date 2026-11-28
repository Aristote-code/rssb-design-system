"use client";

import { useState } from "react";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";

/**
 * Test fixture (not in the nav, not indexed): every Language switcher variant and state, one per
 * [data-case] cell, for tests/language-switcher.test.mjs and the review screenshots.
 */
export default function LanguageSwitcherFixtures() {
  const [saved, setSaved] = useState("rw");
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Language switcher fixtures</h1>
      <div data-case="menu">
        <LanguageSwitcher defaultValue="en" />
      </div>
      <div data-case="menu-outline">
        <LanguageSwitcher trigger="outline" defaultValue="fr" />
      </div>
      <div data-case="menu-controlled" className="flex items-center gap-12">
        <LanguageSwitcher value={saved} onValueChange={setSaved} setDocumentLang={false} />
        <output data-part="saved">{saved}</output>
      </div>
      <div data-case="inline">
        <LanguageSwitcher variant="inline" defaultValue="rw" />
      </div>
      <div data-case="inline-links">
        <LanguageSwitcher variant="inline" value="en" getHref={(l) => `#${l}/pensions`} />
      </div>
      <div data-case="translated">
        <LanguageSwitcher label="Ururimi" defaultValue="rw" />
      </div>
      <div data-case="narrow" className="w-full max-w-measure-narrow">
        <LanguageSwitcher variant="inline" defaultValue="fr" />
      </div>
    </main>
  );
}
