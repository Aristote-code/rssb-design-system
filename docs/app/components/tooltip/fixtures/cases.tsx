"use client";

import { Button } from "@/registry/ui/button";
import { Icon, type IconName } from "@/registry/ui/icon";
import { Tooltip, TooltipGroup, TooltipProvider } from "@/registry/ui/tooltip";

/**
 * Test fixture body for tests/tooltip.test.mjs: an icon-only trigger (tooltip = its name), a
 * labelled trigger (tooltip = a description), one per side, a long label, a
 * trigger at the right edge (collision), a French label, and a sample the look tests open with focus.
 */
const SIDES = ["top", "right", "bottom", "left"] as const;

export function TooltipCases() {
  return (
    <TooltipProvider>
      <main id="main" className="flex flex-col gap-48 bg-page px-16 py-64 text-primary">
        <h1 className="text-heading-4">Tooltip fixtures</h1>
        <div className="flex flex-wrap items-center gap-24">
          <Button variant="outline" data-testid="before">
            Before
          </Button>
          <div data-case="icon-only">
            <Tooltip content="Download statement">
              <Button variant="ghost" iconOnly aria-label="Download statement" data-testid="icon-only">
                <Icon name="document-download" />
              </Button>
            </Tooltip>
          </div>
          <div data-case="described">
            <Tooltip content="CSV file, up to 10,000 rows">
              <Button variant="secondary" data-testid="described">
                Export members
              </Button>
            </Tooltip>
          </div>
          <Button variant="outline" data-testid="after">
            After
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-24 px-64">
          {SIDES.map((side) => (
            <div key={side} data-case={`side-${side}`}>
              <Tooltip content={`On the ${side}`} side={side}>
                <Button variant="outline" data-testid={`side-${side}`}>
                  {side}
                </Button>
              </Tooltip>
            </div>
          ))}
        </div>
        <div data-case="long">
          <Tooltip content="Your employer pays 5% and you pay 3% of your gross salary each month, and both are due by the 15th">
            <Button variant="outline" data-testid="long">
              How it is calculated
            </Button>
          </Tooltip>
        </div>
        <div data-case="fr" lang="fr">
          <Tooltip content="Télécharger le relevé de cotisations" lang="fr">
            <Button variant="outline" iconOnly aria-label="Télécharger le relevé de cotisations" data-testid="fr">
              <Icon name="document-download" />
            </Button>
          </Tooltip>
        </div>
        <div data-case="edge" className="flex justify-end">
          <Tooltip content="Print receipt RCT-0931 for November 2026" side="right">
            <Button variant="ghost" iconOnly aria-label="Print receipt" data-testid="edge">
              <Icon name="printer" />
            </Button>
          </Tooltip>
        </div>
        <div data-case="group" className="flex flex-wrap items-center gap-16">
          <TooltipGroup>
            <div role="toolbar" aria-label="Claim CLM-2026-0142" className="flex gap-4">
              {[
                ["eye", "View claim"],
                ["document-download", "Download claim CLM-2026-0142 as a PDF"],
                ["printer", "Print claim"],
              ].map(([icon, label]) => (
                <Tooltip key={label} content={label} side="bottom" arrow>
                  <Button variant="ghost" iconOnly aria-label={label} data-testid={`group-${icon}`}>
                    <Icon name={icon as IconName} />
                  </Button>
                </Tooltip>
              ))}
            </div>
          </TooltipGroup>
          <Button variant="outline" data-testid="after-group">
            After the toolbar
          </Button>
        </div>
        <div data-case="open" className="pb-64">
          <Tooltip content="Look sample">
            <Button variant="outline" data-testid="open">
              Look sample trigger
            </Button>
          </Tooltip>
        </div>
      </main>
    </TooltipProvider>
  );
}
