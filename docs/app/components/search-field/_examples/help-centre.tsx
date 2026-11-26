"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";

type Article = { title: string; summary: string };

const ARTICLES: Article[] = [
  { title: "Old-age pension: who can get it and how to apply", summary: "The pension age, the years of contributions you need and the documents to bring." },
  { title: "Pay employer contributions online", summary: "Declare your employees and pay by mobile money or bank transfer." },
  { title: "Check your contribution statement", summary: "See every month your employer declared for you, and what to do if one is missing." },
  { title: "Claim maternity leave benefits", summary: "Who can claim, how much is paid and when to apply." },
  { title: "Report a work accident", summary: "What your employer must report, and how occupational hazard benefits are paid." },
  { title: "Change your phone number or bank account", summary: "Update the details RSSB uses to reach you and pay you." },
];

/* The help centre: the search is the main thing on the page, so lg, with a Search button. */
export function SearchHelp() {
  const [searched, setSearched] = React.useState<string | null>(null);
  const words = (searched ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const results = searched === null ? [] : ARTICLES.filter((a) => words.every((w) => `${a.title} ${a.summary}`.toLowerCase().includes(w)));

  return (
    <div className="grid gap-16">
      <SearchField
        size="lg"
        label="Search help"
        placeholder="e.g. pension age"
        name="q"
        submitLabel="Search"
        onSearch={(value) => setSearched(value.trim() || null)}
        onClear={() => setSearched(null)}
      />
      <p role="status" className="text-caption-medium text-secondary">
        {searched === null ? "" : results.length === 1 ? `1 article about "${searched}"` : `${results.length} articles about "${searched}"`}
      </p>
      {results.length > 0 ? (
        <ul className="m-0 grid list-none gap-16 p-0">
          {results.map((a) => (
            <li key={a.title} className="grid gap-4">
              <span className="text-content-accent text-primary">{a.title}</span>
              <span className="text-caption-regular text-secondary">{a.summary}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {searched !== null && results.length === 0 ? (
        <p className="text-content-regular text-primary">
          No articles match &quot;{searched}&quot;. Try fewer words, such as &quot;pension&quot; or &quot;contributions&quot;.
        </p>
      ) : null}
    </div>
  );
}
