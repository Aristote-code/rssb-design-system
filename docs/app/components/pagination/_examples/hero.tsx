"use client";

import { Pagination } from "@/registry/ui/pagination";

export function ClaimsPages() {
  return <Pagination page={3} pageCount={24} getHref={(page) => `?page=${page}#hero`} label="Claims pages" className="w-full" />;
}
