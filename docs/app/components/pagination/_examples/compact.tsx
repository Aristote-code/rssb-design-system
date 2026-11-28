"use client";

import { Pagination } from "@/registry/ui/pagination";

export function CompactLayout() {
  return <Pagination layout="compact" page={3} pageCount={10} getHref={(p) => `?page=${p}#compact`} label="Medical claims pages" className="w-full" />;
}
