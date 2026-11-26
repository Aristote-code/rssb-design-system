import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Textarea } from "@/registry/ui/textarea";
import { GrowCases, InFieldset, KeyboardForm, LimitCases, LongLabel, StateGrid } from "./cases";
import "../states.css";

/**
 * Test fixture (not in the nav, not indexed): every Textarea state x slot, heights by rows, the
 * character limit, auto-grow and resize, keyboard and a long translated label, one per [data-case]
 * cell, for tests/textarea.test.mjs and review screenshots. Hover and focus are driven by the test
 * with a real pointer and keyboard; the "forced" row draws them statically for screenshots.
 */
export const metadata: Metadata = { title: "Textarea fixtures", robots: { index: false } };

const ROWS = [1, 2, 4, 8] as const;

export default function TextareaFixtures() {
  return (
    <main id="main" className="flex flex-col gap-40 py-24">
      <h1 className="text-heading-4 text-primary">Textarea fixtures</h1>

      <section aria-label="Height parity" className="grid gap-16">
        <div data-case="parity-md" className="flex flex-wrap items-end gap-8">
          <Textarea rows={1} label="Short note" hideNecessity className="min-w-0 flex-1" />
          <Input label="Member ID" hideNecessity inputMode="numeric" className="min-w-0 flex-1" />
          <Button>Save note</Button>
        </div>
        <div className="grid gap-16 sm:grid-cols-4">
          {ROWS.map((r) => (
            <div key={r} data-case={`rows-${r}`} data-rows={r} className="min-w-0">
              <Textarea rows={r} label={`${r} row${r === 1 ? "" : "s"}`} hideNecessity />
            </div>
          ))}
        </div>
      </section>

      <KeyboardForm />
      <LimitCases />
      <GrowCases />
      <StateGrid />

      <section aria-label="Forced hover and focus" className="grid gap-24 sm:grid-cols-2 lg:grid-cols-4">
        {(["hover", "focus"] as const).map((s) => (
          <div key={s} data-case={`forced-${s}`} data-force-field={s} className="min-w-0">
            <Textarea label={`Reason (${s})`} hint="Say why you think the decision is wrong" required defaultValue="The hospital bill was for my son." />
          </div>
        ))}
        {(["hover", "focus"] as const).map((s) => (
          <div key={`error-${s}`} data-case={`forced-error-${s}`} data-force-field={s} className="min-w-0">
            <Textarea label={`Reason (error, ${s})`} required defaultValue="Wrong" error="Say why you think the decision is wrong" />
          </div>
        ))}
      </section>

      {/* The Figma set's order (Default, Disabled / Hover, Destructive / Focused), for the comparison image. */}
      <section aria-label="Figma order" data-case="figma-grid" className="grid grid-cols-2 gap-24">
        <Textarea label="Description" placeholder="Enter a description..." />
        <Textarea label="Description" placeholder="Enter a description..." disabled />
        <div data-force-field="hover">
          <Textarea label="Description" placeholder="Enter a description..." />
        </div>
        <Textarea label="Description" placeholder="Enter a description..." invalid />
        <div data-force-field="focus">
          <Textarea label="Description" placeholder="Enter a description..." />
        </div>
      </section>

      <InFieldset />
      <LongLabel />
    </main>
  );
}
