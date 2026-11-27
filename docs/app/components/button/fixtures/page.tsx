import type { Metadata } from "next";
import { Button, type ButtonSize, type ButtonVariant } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

/**
 * Test fixture (not in the nav, not indexed): every Button variant x size x prop state, one per
 * [data-case] cell, for tests/button.test.mjs and computed-style diffs (link has no icon-only case:
 * it always shows its label), and the link variant inside a line of text. Hover, pressed and
 * focus-visible are driven by the test with a real pointer and keyboard.
 */
export const metadata: Metadata = { title: "Button fixtures", robots: { index: false } };

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "tertiary", "outline", "ghost", "destructive", "destructive-confirm", "link"];
const SIZES: ButtonSize[] = ["sm", "md", "lg"];

export default function ButtonFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1>Button fixtures</h1>
      {VARIANTS.map((v) => (
        <section key={v} aria-label={v} className="flex flex-wrap items-center gap-16">
          {SIZES.map((s) => (
            <div key={s} className="flex flex-wrap items-center gap-8">
              <div data-case={`${v}-${s}-default`}>
                <Button variant={v} size={s}>
                  Save
                </Button>
              </div>
              <div data-case={`${v}-${s}-disabled`}>
                <Button variant={v} size={s} disabled>
                  Save
                </Button>
              </div>
              <div data-case={`${v}-${s}-loading`}>
                <Button variant={v} size={s} loading>
                  Save
                </Button>
              </div>
              <div data-case={`${v}-${s}-leading`}>
                <Button variant={v} size={s} leadingIcon="add">
                  Add dependant
                </Button>
              </div>
              <div data-case={`${v}-${s}-trailing`}>
                <Button variant={v} size={s} trailingIcon="arrow-right">
                  Continue
                </Button>
              </div>
              {v === "link" ? null : (
                <div data-case={`${v}-${s}-icon-only`}>
                  <Button variant={v} size={s} iconOnly aria-label="Search members">
                    <Icon name="search-normal" />
                  </Button>
                </div>
              )}
              <div data-case={`${v}-${s}-link`}>
                <Button variant={v} size={s} asChild>
                  <a href="#fixture-target">View claims</a>
                </Button>
              </div>
              <div data-case={`${v}-${s}-link-disabled`}>
                <Button variant={v} size={s} asChild disabled>
                  <a href="#fixture-target">View claims</a>
                </Button>
              </div>
            </div>
          ))}
        </section>
      ))}
      {/* The link variant inside a line of text, at each type size: the line keeps its height. */}
      <section aria-label="link in text" className="flex flex-col gap-8">
        <p data-case="inline-sm" className="m-0 max-w-measure-narrow text-caption-regular text-secondary">
          Payments open on 1 December.{" "}
          <Button variant="link" size="sm">
            Change date
          </Button>{" "}
          The rest of this sentence wraps onto a second line so both lines can be measured.
        </p>
        <p data-case="inline-md" className="m-0 max-w-measure-narrow text-content-regular text-primary">
          Your statement is ready.{" "}
          <Button variant="link" size="md">
            Download statement
          </Button>{" "}
          The rest of this sentence wraps onto a second line so both lines can be measured.
        </p>
      </section>
      <div data-case="icons" className="flex items-center gap-8">
        <Icon name="add" size={16} />
        <Icon name="add" size={20} />
        <Icon name="add" size={24} />
        <Icon name="search-normal" aria-label="Search" />
      </div>
      <p id="fixture-target">Link target</p>
    </main>
  );
}
