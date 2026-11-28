"use client";

import { useState } from "react";
import { PaginationLoadMore } from "@/registry/ui/pagination";

export function LoadMore() {
  const [shown, setShown] = useState(20);
  const [loading, setLoading] = useState(false);
  return (
    <PaginationLoadMore
      shown={shown}
      total={248}
      loading={loading}
      onLoadMore={() => {
        setLoading(true);
        setTimeout(() => {
          setShown((n) => Math.min(n + 20, 248));
          setLoading(false);
        }, 800);
      }}
    />
  );
}
