"use client";

import * as React from "react";
import { Pagination, PaginationSummary } from "@/registry/ui/pagination";

const NAMES = ["Uwase Aline", "Habimana Eric", "Mukamana Grace", "Niyonzima Jean", "Ingabire Diane", "Mugisha Patrick", "Uwimana Claudine", "Nshimiyimana Joseph"];
const MEMBERS = Array.from({ length: 23 }, (_, i) => `${NAMES[i % NAMES.length]} · RS${48213077 + i * 911}`);

/* After a page change, focus moves to the list's heading and the summary is announced. */
export function EmployerMembers() {
  const [page, setPage] = React.useState(1);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const shown = MEMBERS.slice((page - 1) * 5, page * 5);
  return (
    <section aria-labelledby="members-list-title" className="grid w-full gap-16">
      <h3 ref={headingRef} id="members-list-title" tabIndex={-1} className="rounded-sm text-feature-bold text-primary focus-visible:focus-ring">
        Members
      </h3>
      <ul className="grid">
        {shown.map((m) => (
          <li key={m} className="border-b border-default py-12 text-caption-regular text-primary">
            {m}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-16">
        <PaginationSummary page={page} pageSize={5} total={MEMBERS.length} />
      </div>
      <Pagination
        page={page}
        pageCount={Math.ceil(MEMBERS.length / 5)}
        onPageChange={(p) => {
          setPage(p);
          headingRef.current?.focus();
        }}
        label="Members pages"
      />
    </section>
  );
}
