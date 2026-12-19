"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Input } from "@/registry/ui/input";
import { Badge } from "@/registry/ui/badge";
import { Popover, PopoverBody, PopoverClose, PopoverContent, PopoverDetailRow, PopoverFooter, PopoverHeader, PopoverStatusRow, PopoverTrigger } from "@/registry/ui/popover";

/**
 * Test fixture body for tests/popover.test.mjs: a popover with a field and footer, one with text
 * only, one without the close button, one at the right edge, an icon-only trigger, and a French one.
 */
export function PopoverCases() {
  const [saved, setSaved] = React.useState(0);
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
      <h1 className="text-heading-4">Popover fixtures</h1>
      <div className="flex flex-wrap items-center gap-16">
        <Button variant="outline" data-testid="before">
          Before
        </Button>
        <div data-case="form">
          <Popover>
            <PopoverTrigger>
              <Button variant="outline" data-testid="form">
                Change payment day
              </Button>
            </PopoverTrigger>
            <PopoverContent
              title="Monthly payment day"
              description="We take the contribution on this day each month."
              footer={
                <>
                  <PopoverClose>
                    <Button variant="outline" size="sm" data-testid="cancel">
                      Cancel
                    </Button>
                  </PopoverClose>
                  <PopoverClose>
                    <Button size="sm" data-testid="save" onClick={() => setSaved((n) => n + 1)}>
                      Save day
                    </Button>
                  </PopoverClose>
                </>
              }
            >
              <Input label="Day of the month" hint="From 1 to 28" required defaultValue="15" size="sm" />
            </PopoverContent>
          </Popover>
        </div>
        <div data-case="text">
          <Popover>
            <PopoverTrigger>
              <Button variant="outline" data-testid="text">
                Who counts as a dependant?
              </Button>
            </PopoverTrigger>
            <PopoverContent title="Dependants">
              <p className="text-secondary">Your spouse and your children under 21.</p>
            </PopoverContent>
          </Popover>
        </div>
        <div data-case="no-close">
          <Popover>
            <PopoverTrigger>
              <Button variant="outline" data-testid="no-close">
                Remove
              </Button>
            </PopoverTrigger>
            <PopoverContent
              title="Remove Uwase Aline?"
              showClose={false}
              footer={
                <PopoverClose>
                  <Button variant="outline" size="sm">
                    Keep
                  </Button>
                </PopoverClose>
              }
            />
          </Popover>
        </div>
        <div data-case="icon">
          <Popover>
            <PopoverTrigger>
              <Button variant="ghost" iconOnly aria-label="How the penalty is calculated" data-testid="icon">
                <Icon name="info-circle" />
              </Button>
            </PopoverTrigger>
            <PopoverContent title="How the penalty is calculated">
              <p>1.5% for each month it is late.</p>
            </PopoverContent>
          </Popover>
        </div>
        <Button variant="outline" data-testid="after">
          After
        </Button>
      </div>
      <p data-testid="saved" data-count={saved}>
        Saved {saved}
      </p>
      <div data-case="edge" className="flex justify-end">
        <Popover>
          <PopoverTrigger>
            <Button variant="outline" data-testid="edge">
              At the edge
            </Button>
          </PopoverTrigger>
          <PopoverContent title="Kept on screen" align="start">
            <p>It shifts to stay inside the viewport.</p>
          </PopoverContent>
        </Popover>
      </div>
      <div data-case="arrow" className="flex flex-wrap gap-16 pt-48">
        {(["bottom", "top"] as const).map((side) => (
          <Popover key={side}>
            <PopoverTrigger>
              <Button variant="outline" data-testid={`arrow-${side}`}>
                {`Arrow ${side}`}
              </Button>
            </PopoverTrigger>
            <PopoverContent title="Declaration reminders" side={side} arrow>
              <p>We remind you three days before the deadline.</p>
            </PopoverContent>
          </Popover>
        ))}
      </div>
      <div data-case="detail">
        <Popover>
          <PopoverTrigger>
            <Button variant="outline" data-testid="detail">
              November 2026
            </Button>
          </PopoverTrigger>
          <PopoverContent wash side="bottom" align="start">
            <PopoverHeader title="Contribution details" description="November 2026, from your employer" />
            <PopoverBody>
              <PopoverDetailRow icon="buildings" strong>
                Umucyo Builders Ltd
              </PopoverDetailRow>
              <PopoverDetailRow icon="calendar">Working period: 8 Aug 2020 to today</PopoverDetailRow>
              <PopoverStatusRow label="Status">
                <Badge tone="warning">No contribution paid</Badge>
              </PopoverStatusRow>
            </PopoverBody>
            <PopoverFooter>
              <Button leadingIcon="message-question" data-testid="report">
                Report issue
              </Button>
            </PopoverFooter>
          </PopoverContent>
        </Popover>
      </div>
      <div data-case="fr" lang="fr">
        <Popover>
          <PopoverTrigger>
            <Button variant="outline" data-testid="fr">
              Personnes à charge
            </Button>
          </PopoverTrigger>
          <PopoverContent title="Personnes à charge couvertes par vos prestations" description="Votre conjoint et vos enfants de moins de 21 ans, ou de moins de 25 ans pendant leurs études." text={{ close: "Fermer" }} />
        </Popover>
      </div>
    </main>
  );
}
