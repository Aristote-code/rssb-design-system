"use client";

import { Pagination, PaginationSummary } from "@/registry/ui/pagination";

export function WithSummary() {
  return (
    <div className="grid w-full gap-12">
      <PaginationSummary page={1} pageSize={10} total={248} />
      <Pagination page={1} pageCount={25} getHref={(p) => `?page=${p}#summary`} label="Health facilities pages" />
    </div>
  );
}
