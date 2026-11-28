import type { Metadata } from "next";
import { Kbd } from "@/registry/ui/kbd";

/** Test fixture (not in the nav, not indexed): both sizes, a symbol, a translated symbol, a chord and keys in text, one per [data-case] cell, for tests/kbd.test.mjs. */
export const metadata: Metadata = { title: "Kbd fixtures", robots: { index: false } };

export default function KbdFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Kbd fixtures</h1>
      <div data-case="md">
        <Kbd>Esc</Kbd>
      </div>
      <div data-case="sm">
        <Kbd size="sm">Esc</Kbd>
      </div>
      <div data-case="letter-md">
        <Kbd>K</Kbd>
      </div>
      <div data-case="letter-sm">
        <Kbd size="sm">K</Kbd>
      </div>
      <div data-case="symbol">
        <Kbd>⌘</Kbd>
      </div>
      <div data-case="symbol-fr" lang="fr">
        <Kbd text={{ "⇧": "Maj" }}>⇧</Kbd>
      </div>
      <div data-case="chord">
        <Kbd>⌘K</Kbd>
      </div>
      <p data-case="in-text" className="m-0 text-content-regular text-primary">
        Press <Kbd>Esc</Kbd> to close
      </p>
      <div data-case="on-highlight" className="flex items-center gap-8 bg-primary-subtle p-8">
        <span className="text-caption-medium text-link">Go to claims</span>
        <Kbd aria-hidden="true">G</Kbd>
      </div>
    </main>
  );
}
