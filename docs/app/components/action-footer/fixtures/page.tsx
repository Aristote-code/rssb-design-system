import type { Metadata } from "next";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { ScrollArea } from "@/registry/ui/scroll-area";

/** Test fixture (not in the nav, not indexed): inline, with start, between, sticky in a scrolling box and long Kinyarwanda labels, one per [data-case] cell, for tests/action-footer.test.mjs. */
export const metadata: Metadata = { title: "Action footer fixtures", robots: { index: false } };

export default function ActionFooterFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Action footer fixtures</h1>
      <div data-case="inline">
        <ActionFooter>
          <Button variant="outline">Cancel</Button>
          <Button>Submit claim</Button>
        </ActionFooter>
      </div>
      <div data-case="start">
        <ActionFooter start={<Button variant="tertiary">Save draft</Button>}>
          <Button variant="outline">Cancel</Button>
          <Button>Submit claim</Button>
        </ActionFooter>
      </div>
      <div data-case="status">
        <ActionFooter start={<span role="status">Saved at 10:42</span>}>
          <Button>Publish</Button>
        </ActionFooter>
      </div>
      <div data-case="between">
        <ActionFooter align="between">
          <Button variant="outline">Back</Button>
          <Button>Continue</Button>
        </ActionFooter>
      </div>
      <div data-case="sticky">
        <ScrollArea aria-label="Long form" fade={false} className="max-h-menu-max-height border border-default">
          <div className="flex flex-col gap-16 p-24">
            {Array.from({ length: 14 }, (_, i) => (
              <p key={i} className="m-0 text-content-regular text-primary">
                Field {i + 1}
              </p>
            ))}
          </div>
          <ActionFooter position="sticky">
            <Button variant="outline">Cancel</Button>
            <Button>Register member</Button>
          </ActionFooter>
        </ScrollArea>
      </div>
      <div data-case="rw" lang="rw">
        <ActionFooter start={<Button variant="tertiary">Bika by&apos;agateganyo</Button>}>
          <Button variant="outline">Hagarika</Button>
          <Button>Ohereza ikirego</Button>
        </ActionFooter>
      </div>
    </main>
  );
}
