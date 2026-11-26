"use client";

import { Button } from "@/registry/ui/button";
import { Radio, RadioGroup } from "@/registry/ui/radio";

/* A filter panel in the officer claims screen: a dense desktop tool used with a pointer. */
export function ClaimStatusFilter() {
  return (
    <form className="grid w-fit gap-16" onSubmit={(event) => event.preventDefault()}>
      <RadioGroup legend="Claim status" name="claimStatus" defaultValue="all" size="sm" hideNecessity>
        <Radio value="all" label="All claims" />
        <Radio value="pending" label="Waiting for a decision" />
        <Radio value="approved" label="Approved" />
        <Radio value="rejected" label="Rejected" />
      </RadioGroup>
      <div>
        <Button type="submit" size="sm">
          Apply filter
        </Button>
      </div>
    </form>
  );
}
