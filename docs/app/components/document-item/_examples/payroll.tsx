"use client";

import { DocumentItem } from "@/registry/ui/document-item";

export function EmployerPayrollFiles() {
  return (
    <ul role="list" className="m-0 grid list-none gap-8 p-0">
      <li>
        <DocumentItem name="payroll-november-2026.xlsx" fileSize="XLSX, 220 KB" date="30 Nov 2026" status="reviewed" onView={() => {}} downloadHref="/files/payroll-november-2026.xlsx" />
      </li>
      <li>
        <DocumentItem
          name="payroll-october-2026.csv"
          fileSize="CSV, 96 KB"
          date="31 Oct 2026"
          status="rejected"
          note="Row 48 has no RSSB number. Correct it and send the file again"
          onView={() => {}}
          downloadHref="/files/payroll-october-2026.csv"
        />
      </li>
    </ul>
  );
}
