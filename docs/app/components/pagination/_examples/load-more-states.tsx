"use client";

import { PaginationLoadMore } from "@/registry/ui/pagination";

export function LoadMoreStates() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-48">
      <PaginationLoadMore shown={20} total={248} onLoadMore={() => {}} />
      <PaginationLoadMore shown={40} total={248} loading onLoadMore={() => {}} />
      <PaginationLoadMore shown={248} total={248} onLoadMore={() => {}} />
    </div>
  );
}
