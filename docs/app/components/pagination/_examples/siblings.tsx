"use client";

import { Pagination } from "@/registry/ui/pagination";

/* Two pages each side of the current one, on a wide officer screen. */
export function TwoSiblings() {
  return <Pagination siblingCount={2} page={12} pageCount={40} getHref={(p) => `?page=${p}#siblings`} label="Employers pages" className="w-full" />;
}
