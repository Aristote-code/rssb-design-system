"use client";

import * as React from "react";
import { Combobox, type ComboboxOption } from "@/registry/ui/combobox";
import { searchEmployers } from "./employers";

export function EmployerLookup() {
  const [options, setOptions] = React.useState<ComboboxOption[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [employer, setEmployer] = React.useState("");
  const request = React.useRef(0);

  const search = (query: string) => {
    const id = ++request.current;
    if (query.trim().length < 2) {
      setOptions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    searchEmployers(query).then((found) => {
      // Only the answer to the latest text counts.
      if (id !== request.current) return;
      setOptions(found);
      setLoading(false);
    });
  };

  return (
    <Combobox
      label="Employer"
      hint="Type the employer's name, TIN or RSSB employer number"
      required
      leadingIcon="building"
      placeholder="Search employers"
      name="employer"
      options={options}
      filter={false}
      loading={loading}
      emptyMessage="Type at least 2 letters or 3 digits"
      onQueryChange={search}
      value={employer}
      onValueChange={setEmployer}
    />
  );
}
