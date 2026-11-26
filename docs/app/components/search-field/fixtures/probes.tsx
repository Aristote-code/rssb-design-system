"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { SearchField, type SearchFieldProps } from "@/registry/ui/search-field";

/** A fixture cell: a SearchField whose submit Button (when it has one) has a search to run. */
export function Cell(props: SearchFieldProps) {
  return <SearchField {...props} onSearch={props.submitLabel ? () => {} : undefined} />;
}

/**
 * The interactive probes of the fixtures page, read by tests/search-field.test.mjs: what onSearch,
 * onClear and onValueChange received, whether Escape reached the element around the field, and the
 * form data a field submits.
 */
export function SearchFixtureProbes() {
  const [searched, setSearched] = React.useState<string[]>([]);
  const [cleared, setCleared] = React.useState(0);
  const [escapes, setEscapes] = React.useState(0);
  const [controlled, setControlled] = React.useState("Kigali");
  const [submits, setSubmits] = React.useState(0);
  const [formData, setFormData] = React.useState("");

  return (
    <>
      <section aria-label="Keyboard" data-case="keyboard" className="grid gap-16 sm:grid-cols-2">
        <div
          className="grid gap-8"
          onKeyDown={(event) => {
            if (event.key === "Escape") setEscapes((n) => n + 1);
          }}
        >
          <SearchField
            id="fx-search"
            label="Search members"
            placeholder="Member ID or name"
            name="q"
            submitLabel="Find member"
            onSearch={(value) => setSearched((s) => [...s, value])}
            onClear={() => setCleared((n) => n + 1)}
          />
          <p className="text-caption-regular text-secondary">
            Searched: <span id="fx-searched">{searched.join("|")}</span> · Cleared: <span id="fx-cleared">{cleared}</span> · Escape reached the
            parent: <span id="fx-escapes">{escapes}</span>
          </p>
        </div>
        <div className="grid gap-8">
          <SearchField
            id="fx-controlled"
            landmark={false}
            label="Search districts"
            placeholder="District"
            value={controlled}
            onValueChange={setControlled}
          />
          <p className="text-caption-regular text-secondary">
            Value: <span id="fx-controlled-value">{controlled}</span>
          </p>
        </div>
        <SearchField id="fx-disabled" landmark={false} label="Search statements" placeholder="Statement month" defaultValue="October 2026" disabled submitLabel="Search" onSearch={() => {}} />
        <div className="flex items-end">
          <Button id="fx-after" variant="outline">
            Next control
          </Button>
        </div>
      </section>

      <section aria-label="Forms" data-case="form" className="grid gap-16 sm:grid-cols-2">
        <form
          id="fx-form"
          noValidate
          className="grid gap-8"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmits((n) => n + 1);
            setFormData(new URLSearchParams(new FormData(event.currentTarget) as unknown as Record<string, string>).toString());
          }}
        >
          <SearchField id="fx-form-plain" landmark={false} label="Search employers" placeholder="Employer name or TIN" name="employer" defaultValue="Inyange" />
          <SearchField id="fx-form-onsearch" landmark={false} label="Search sectors" placeholder="Sector" name="sector" defaultValue="Kicukiro" onSearch={() => setSearched((s) => [...s, "sector"])} />
          <div className="flex gap-8">
            <Button type="submit" size="sm">
              Apply
            </Button>
            <Button id="fx-reset" type="reset" size="sm" variant="outline">
              Reset
            </Button>
          </div>
          <p className="text-caption-regular text-secondary">
            Submits: <span id="fx-submits">{submits}</span> · Data: <span id="fx-form-data">{formData}</span>
          </p>
        </form>
        <SearchField id="fx-nolandmark" landmark={false} label="Search employees" placeholder="Name or member ID" size="sm" />
      </section>
    </>
  );
}
