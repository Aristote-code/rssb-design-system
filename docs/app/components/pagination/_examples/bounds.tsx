"use client";

import { Pagination } from "@/registry/ui/pagination";

/* Previous is disabled on the first page, Next on the last. */
export function FirstAndLastPage() {
  return (
    <div className="grid w-full gap-24">
      <Pagination page={1} pageCount={8} getHref={(p) => `?page=${p}#bounds`} label="Claims pages, first page" />
      <Pagination page={8} pageCount={8} getHref={(p) => `?page=${p}#bounds`} label="Claims pages, last page" />
    </div>
  );
}
