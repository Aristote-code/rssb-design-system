"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";

const employees = [
  { id: "1198580123456", name: "Uwase Aline", salary: "450,000" },
  { id: "1199270654321", name: "Mugisha Eric", salary: "380,000" },
  { id: "1198870112233", name: "Ingabire Diane", salary: "520,000" },
  { id: "1200080445566", name: "Habimana Jean", salary: "310,000" },
];

export function EmployerRoster() {
  const [picked, setPicked] = React.useState<string[]>([employees[1].id]);
  const all = picked.length === employees.length ? true : picked.length > 0 ? "indeterminate" : false;

  return (
    <div className="grid gap-16">
      <div className="flex flex-wrap items-center gap-8">
        <p role="status" className="m-0 text-caption-medium text-secondary">
          {picked.length} of {employees.length} employees selected
        </p>
        <Button size="sm" variant="outline" leadingIcon="document-download">
          Download payslips
        </Button>
      </div>
      {/* RSSB-GAP: Table component. A plain table until the RSSB Table exists. */}
      <table className="w-full border-collapse text-start font-sans">
        <caption className="sr-only">Employees, November 2026 contributions</caption>
        <thead>
          <tr className="border-b border-default bg-subtle">
            <th scope="col" className="w-control-md-height p-0">
              <Checkbox size="sm" aria-label="Select all employees" checked={all} onCheckedChange={(next) => setPicked(next ? employees.map((e) => e.id) : [])} />
            </th>
            <th scope="col" className="px-12 text-start text-caption-bold text-primary">
              Employee
            </th>
            <th scope="col" className="px-12 text-end text-caption-bold text-primary">
              Monthly salary in RWF
            </th>
          </tr>
        </thead>
        <tbody>
          {employees.map((e) => {
            const on = picked.includes(e.id);
            return (
              <tr key={e.id} className={on ? "border-b border-default bg-primary-subtle" : "border-b border-default"}>
                <td className="p-0">
                  <Checkbox
                    size="sm"
                    name="employees"
                    value={e.id}
                    aria-label={`Select ${e.name}`}
                    checked={on}
                    onCheckedChange={(next) => setPicked((p) => (next ? [...p, e.id] : p.filter((x) => x !== e.id)))}
                  />
                </td>
                <td className="px-12 text-caption-regular text-primary">{e.name}</td>
                <td className="px-12 text-end text-caption-regular text-primary">{e.salary}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
