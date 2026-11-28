"use client";

import { Pagination } from "@/registry/ui/pagination";

export function PaginationSizes() {
  return (
    <div className="grid w-full gap-24">
      <Pagination size="md" page={4} pageCount={12} getHref={(p) => `?page=${p}#sizes`} label="Contributions pages, medium" />
      <Pagination size="sm" page={4} pageCount={12} getHref={(p) => `?page=${p}#sizes`} label="Contributions pages, small" />
    </div>
  );
}
