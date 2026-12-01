"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Popover, PopoverBody, PopoverContent, PopoverDetailRow, PopoverFooter, PopoverHeader, PopoverStatusRow, PopoverTrigger } from "@/registry/ui/popover";

/* The detail of one month: the wash and its rim, the facts as icon rows, the status with its
   Badge, and one full-width main action. */
export function ContributionDetails() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline">November 2026</Button>
      </PopoverTrigger>
      <PopoverContent wash side="bottom" align="start">
        <PopoverHeader title="Contribution details" description="November 2026, from your employer" />
        <PopoverBody>
          <PopoverDetailRow icon="buildings" strong>
            Umucyo Builders Ltd
          </PopoverDetailRow>
          <PopoverDetailRow icon="calendar">Working period: 8 Aug 2020 to today</PopoverDetailRow>
          <PopoverStatusRow label="Status">
            <Badge variant="warning">No contribution paid</Badge>
          </PopoverStatusRow>
        </PopoverBody>
        <PopoverFooter>
          <Button leadingIcon="message-question">Report issue</Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
