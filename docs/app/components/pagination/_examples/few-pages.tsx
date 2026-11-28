"use client";

import { Pagination } from "@/registry/ui/pagination";

export function FewPages() {
  return <Pagination page={2} pageCount={5} getHref={(p) => `?page=${p}#few-pages`} label="Payments pages" className="w-full" />;
}
