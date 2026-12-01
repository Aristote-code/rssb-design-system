"use client";

import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { InfoTip } from "@/registry/ui/info-tip";
import { StatCard } from "@/registry/ui/stat-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

/* Its other places: a StatCard's label, a DescriptionList term, a Table heading. */
export function Places() {
  return (
    <div className="flex flex-col gap-24">
      <StatCard label="Pension savings (RWF)" info={<InfoTip label="About pension savings" content="All you and your employers have paid in, with interest" />} value="1,284,000" icon="wallet-money" />
      <DescriptionList>
        <DescriptionItem label="Replacement rate" info={<InfoTip label="About replacement rate" content="Your pension as a share of your last salary" />}>
          42%
        </DescriptionItem>
      </DescriptionList>
      <Table>
        <TableCaption visuallyHidden>Contributions</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead align="end" info={<InfoTip label="About penalty" content="1.5% of the overdue amount for each month late" />}>
              Penalty (RWF)
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>October 2026</TableCell>
            <TableCell align="end">675</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
