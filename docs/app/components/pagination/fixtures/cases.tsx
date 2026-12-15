"use client";

import * as React from "react";
import { Pagination, PaginationLoadMore, PaginationPageSize, PaginationSummary, type PaginationLayout, type PaginationSize } from "@/registry/ui/pagination";

const href = (p: number) => `?page=${p}`;

export function PaginationCases() {
  const [clicked, setClicked] = React.useState(1);
  const [size, setSize] = React.useState(10);
  const [shown, setShown] = React.useState(20);
  const [loading, setLoading] = React.useState(false);
  const sizes: PaginationSize[] = ["sm", "md"];
  const layouts: PaginationLayout[] = ["full", "compact"];
  return (
    <div className="grid min-w-0 gap-24">
      {sizes.flatMap((s) =>
        layouts.map((l) => (
          <div key={`${s}-${l}`} data-case={`${s}-${l}`} className={l === "full" ? "hidden sm:block" : "min-w-0"}>
            <Pagination size={s} layout={l} page={5} pageCount={20} getHref={href} label={`Fixture ${s} ${l}`} />
          </div>
        )),
      )}
      <div data-case="auto" className="min-w-0">
        <Pagination page={3} pageCount={10} getHref={href} label="Fixture auto" />
      </div>
      <div data-case="first" className="hidden sm:block">
        <Pagination layout="full" page={1} pageCount={10} getHref={href} label="Fixture first" />
      </div>
      <div data-case="last" className="hidden sm:block">
        <Pagination layout="full" page={10} pageCount={10} getHref={href} label="Fixture last" />
      </div>
      <div data-case="few" className="hidden sm:block">
        <Pagination layout="full" page={2} pageCount={4} getHref={href} label="Fixture few" />
      </div>
      <div data-case="single" className="hidden sm:block">
        <Pagination layout="full" page={1} pageCount={1} getHref={href} label="Fixture single" />
      </div>
      <div data-case="buttons" className="hidden sm:block">
        <Pagination layout="full" page={clicked} pageCount={12} onPageChange={setClicked} label="Fixture buttons" />
        <p data-part="clicked">{clicked}</p>
      </div>
      <div data-case="in-card" className="min-w-0 max-w-[calc(var(--rssb-space-64)*5_-_var(--rssb-space-8))]">
        <Pagination page={1} pageCount={5} getHref={href} label="Fixture in card" />
      </div>
      <div data-case="long-words" className="min-w-0" lang="rw">
        <Pagination
          layout="compact"
          page={3}
          pageCount={10}
          getHref={href}
          label="Fixture long words"
          text={{ previous: "Ibibanziriza", next: "Ibikurikira", pageOf: (p, c) => `Urupapuro ${p} kuri ${c}` }}
        />
      </div>
      <div data-case="summary" className="min-w-0 flex items-center gap-16">
        <PaginationSummary page={2} pageSize={size} total={248} />
        <PaginationPageSize value={size} onValueChange={setSize} />
      </div>
      <div data-case="summary-empty" className="min-w-0">
        <PaginationSummary page={1} pageSize={10} total={0} />
      </div>
      <div data-case="load-more" className="min-w-0">
        <PaginationLoadMore
          shown={shown}
          total={45}
          loading={loading}
          onLoadMore={() => {
            setLoading(true);
            setTimeout(() => {
              setShown((n) => Math.min(n + 20, 45));
              setLoading(false);
            }, 400);
          }}
        />
      </div>
      <div data-case="load-more-sm" className="min-w-0">
        <PaginationLoadMore shown={20} total={248} size="sm" onLoadMore={() => {}} />
      </div>
      <div data-case="load-more-done" className="min-w-0">
        <PaginationLoadMore shown={248} total={248} onLoadMore={() => {}} />
      </div>
    </div>
  );
}
