"use client";

import * as React from "react";
import { Pagination, PaginationPageSize, PaginationSummary } from "@/registry/ui/pagination";

const TOTAL = 1204;

export function RowsPerPage() {
  const [pageSize, setPageSize] = React.useState(25);
  const [page, setPage] = React.useState(1);
  const pageCount = Math.ceil(TOTAL / pageSize);
  return (
    <div className="grid w-full gap-16">
      <div className="flex flex-wrap items-center justify-between gap-16">
        <PaginationSummary page={page} pageSize={pageSize} total={TOTAL} />
        <PaginationPageSize
          value={pageSize}
          onValueChange={(n) => {
            setPageSize(n);
            setPage(1);
          }}
        />
      </div>
      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} label="Registered members pages" />
    </div>
  );
}
