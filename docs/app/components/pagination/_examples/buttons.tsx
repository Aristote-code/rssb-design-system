"use client";

import * as React from "react";
import { Pagination } from "@/registry/ui/pagination";

/* A list that is not addressed by URL: onPageChange, and the pages are buttons. */
export function DependantsPagesAsButtons() {
  const [page, setPage] = React.useState(1);
  return (
    <div className="grid w-full gap-12">
      <p className="text-caption-regular text-secondary">Showing page {page} of dependants</p>
      <Pagination page={page} pageCount={6} onPageChange={setPage} label="Dependants pages" />
    </div>
  );
}
