"use client";

import { Pagination } from "@/registry/ui/pagination";

/* Near the start, in the middle and near the end of 50 pages. */
export function EllipsisPositions() {
  return (
    <div className="grid w-full gap-24">
      <Pagination page={2} pageCount={50} getHref={(p) => `?page=${p}#ellipsis`} label="Members pages, near the start" />
      <Pagination page={25} pageCount={50} getHref={(p) => `?page=${p}#ellipsis`} label="Members pages, in the middle" />
      <Pagination page={49} pageCount={50} getHref={(p) => `?page=${p}#ellipsis`} label="Members pages, near the end" />
    </div>
  );
}
