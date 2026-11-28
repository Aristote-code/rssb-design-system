"use client";

import { Badge } from "@/registry/ui/badge";
import { Pagination, PaginationSummary } from "@/registry/ui/pagination";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const FACILITIES = [
  { name: "CHUK", district: "Nyarugenge", type: "Referral hospital", status: "Contracted" },
  { name: "Kibagabaga Hospital", district: "Gasabo", type: "District hospital", status: "Contracted" },
  { name: "Muhima District Hospital", district: "Nyarugenge", type: "District hospital", status: "Contracted" },
  { name: "Polyclinique La Médicale", district: "Kicukiro", type: "Private clinic", status: "Under review" },
  { name: "Remera Health Centre", district: "Gasabo", type: "Health centre", status: "Contracted" },
];

export function HealthFacilitiesPaged() {
  const page = 3;
  return (
    <Table
      footer={
        <>
          <PaginationSummary page={page} pageSize={5} total={248} />
          <Pagination page={page} pageCount={50} getHref={(p) => `?page=${p}#with-pagination`} label="Health facilities pages" className="w-full" />
        </>
      }
    >
      <TableCaption visuallyHidden>Health facilities</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Health facility</TableHead>
          <TableHead>District</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {FACILITIES.map((f) => (
          <TableRow key={f.name}>
            <TableCell primary>{f.name}</TableCell>
            <TableCell>{f.district}</TableCell>
            <TableCell>{f.type}</TableCell>
            <TableCell>
              <Badge variant={f.status === "Contracted" ? "success" : "primary"}>{f.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
