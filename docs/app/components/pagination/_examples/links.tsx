"use client";

import { Pagination } from "@/registry/ui/pagination";

/* Every page is a link: the page is in the URL, so it can be shared and Back returns to it. */
export function StatementPagesAsLinks() {
  return <Pagination page={4} pageCount={10} getHref={(p) => `?page=${p}#links`} label="Statements pages" className="w-full" />;
}
