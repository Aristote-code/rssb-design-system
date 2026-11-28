"use client";

import { useState } from "react";
import { PaginationLoadMore } from "@/registry/ui/pagination";

const MONTHS = ["October", "September", "August", "July", "June", "May", "April", "March", "February", "January", "December", "November"];
const PAYMENTS = MONTHS.map((month, i) => ({ id: i, month: `${month} ${i < 10 ? 2026 : 2025}`, amount: "RWF 86,400", employer: "Umucyo Builders Ltd" }));

export function PaymentHistory() {
  const [shown, setShown] = useState(4);
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex w-full flex-col gap-16 rounded-lg border border-solid border-default bg-surface p-16">
      <h3 className="m-0 text-content-bold text-primary">Contribution history</h3>
      <ul className="m-0 flex list-none flex-col p-0">
        {PAYMENTS.slice(0, shown).map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-12 border-0 border-b border-solid border-default py-12">
            <span className="flex min-w-0 flex-col">
              <span className="text-content-accent text-primary">{p.month}</span>
              <span className="text-caption-regular text-secondary">{p.employer}</span>
            </span>
            <span className="text-caption-bold tabular-nums text-primary">{p.amount}</span>
          </li>
        ))}
      </ul>
      <PaginationLoadMore
        shown={shown}
        total={PAYMENTS.length}
        loading={loading}
        size="sm"
        onLoadMore={() => {
          setLoading(true);
          setTimeout(() => {
            setShown((n) => Math.min(n + 4, PAYMENTS.length));
            setLoading(false);
          }, 600);
        }}
      />
    </div>
  );
}
