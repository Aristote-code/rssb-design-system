"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { SearchField } from "@/registry/ui/search-field";

type Employee = { name: string; memberId: string; status: "Active" | "On leave" | "Left" };

const EMPLOYEES: Employee[] = [
  { name: "Uwase Aline", memberId: "40021734", status: "Active" },
  { name: "Mukamana Josiane", memberId: "40038812", status: "On leave" },
  { name: "Niyonzima Eric", memberId: "40051290", status: "Active" },
  { name: "Mukamana Grace", memberId: "40067145", status: "Active" },
  { name: "Habimana Jean Claude", memberId: "40072268", status: "Left" },
  { name: "Ingabire Diane", memberId: "40081573", status: "Active" },
];

function useSettled<T>(value: T, delay = 300) {
  const [settled, setSettled] = React.useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

/* A table toolbar on a desktop employer portal: sm controls in one row. The search filters the
   table next to it inside the roster's own region, so it is not a landmark of its own. */
export function EmployerRoster() {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const rows = q ? EMPLOYEES.filter((e) => e.name.toLowerCase().includes(q) || e.memberId.startsWith(q)) : EMPLOYEES;
  const count = useSettled(`Showing ${rows.length} of ${EMPLOYEES.length} employees`);

  return (
    <section aria-label="Employee roster" className="grid gap-12">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <SearchField
          size="sm"
          landmark={false}
          label="Search employees"
          placeholder="Name or member ID"
          name="q"
          value={query}
          onValueChange={setQuery}
          className="min-w-0 flex-1"
        />
        <div className="flex gap-8">
          <Button size="sm" variant="outline" leadingIcon="filter">
            Filter
          </Button>
          <Button size="sm" variant="outline" leadingIcon="document-download">
            Download
          </Button>
        </div>
      </div>
      <p role="status" className="text-caption-medium text-secondary">
        {count}
      </p>
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Employees of Inyange Industries</caption>
        <thead>
          <tr className="border-b border-default bg-subtle">
            <th scope="col" className="px-12 py-8 text-caption-bold text-secondary">
              Name
            </th>
            <th scope="col" className="px-12 py-8 text-caption-bold text-secondary">
              Member ID
            </th>
            <th scope="col" className="px-12 py-8 text-caption-bold text-secondary">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.memberId} className="border-b border-default">
              <td className="px-12 py-8 text-caption-regular text-primary">{e.name}</td>
              <td className="px-12 py-8 text-caption-regular text-primary">{e.memberId}</td>
              <td className="px-12 py-8 text-caption-regular text-primary">{e.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
