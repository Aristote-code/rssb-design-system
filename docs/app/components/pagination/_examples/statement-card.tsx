"use client";

import * as React from "react";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { Pagination } from "@/registry/ui/pagination";

const PAYMENTS = [
  ["25 Nov 2026", "221,040"],
  ["25 Oct 2026", "221,040"],
  ["25 Sep 2026", "221,040"],
  ["26 Aug 2026", "221,040"],
  ["25 Jul 2026", "214,600"],
  ["25 Jun 2026", "214,600"],
];

/* A pensioner's payments in a card: compact, sm, three payments a page. */
export function PaymentsCard() {
  const [page, setPage] = React.useState(1);
  const shown = PAYMENTS.slice((page - 1) * 3, page * 3);
  return (
    <Card as="section" aria-labelledby="payments-card-title">
      <CardHeader>
        <CardTitle as="h3" id="payments-card-title">
          Pension payments
        </CardTitle>
      </CardHeader>
      <ul className="grid">
        {shown.map(([date, amount]) => (
          <li key={date} className="flex justify-between border-b border-default py-12 text-caption-regular text-primary">
            <span>{date}</span>
            <span className="tabular-nums">RWF {amount}</span>
          </li>
        ))}
      </ul>
      <Pagination layout="compact" size="sm" page={page} pageCount={2} onPageChange={setPage} label="Pension payments pages" className="pt-16" />
    </Card>
  );
}
