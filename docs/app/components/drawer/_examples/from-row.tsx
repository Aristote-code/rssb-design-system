"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerFooter, DrawerHeader, DrawerTitle } from "@/registry/ui/drawer";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

type Employee = { name: string; id: string; role: string; salary: string; since: string; upToDate: boolean };
const EMPLOYEES: Employee[] = [
  { name: "Uwimana Claudine", id: "RSSB-2041 7730", role: "Human resources officer", salary: "650,000 RWF", since: "March 2019", upToDate: true },
  { name: "Habimana Jean", id: "RSSB-1987 2215", role: "Driver", salary: "220,000 RWF", since: "June 2021", upToDate: false },
  { name: "Mukamana Alice", id: "RSSB-3310 0458", role: "Accountant", salary: "540,000 RWF", since: "January 2024", upToDate: true },
];

export function EmployeeRows() {
  const [current, setCurrent] = React.useState<Employee | null>(null);
  return (
    <>
      <Table>
        <TableCaption visuallyHidden>Employees of Kigali Heights Ltd</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Job title</TableHead>
            <TableHead align="end">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {EMPLOYEES.map((e) => (
            <TableRow key={e.id}>
              <TableCell>{e.name}</TableCell>
              <TableCell>{e.role}</TableCell>
              <TableCell align="end">
                <Button variant="ghost" size="sm" aria-label={`View ${e.name}`} onClick={() => setCurrent(e)}>
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Drawer open={current !== null} onOpenChange={(open) => !open && setCurrent(null)}>
        {current && (
          <DrawerContent>
            <DrawerHeader icon="user-square">
              <DrawerTitle>{current.name}</DrawerTitle>
              <DrawerDescription>{current.role} at Kigali Heights Ltd.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <DrawerDetails>
                <DrawerDetail icon="personalcard" label="Member ID">
                  {current.id}
                </DrawerDetail>
                <DrawerDetail icon="money" label="Gross salary">
                  {current.salary}
                </DrawerDetail>
                <DrawerDetail icon="calendar" label="Employed since">
                  {current.since}
                </DrawerDetail>
                <DrawerDetail icon="shield-tick" label="Contributions">
                  {current.upToDate ? <Badge variant="success">Up to date</Badge> : <Badge variant="error">1 month overdue</Badge>}
                </DrawerDetail>
              </DrawerDetails>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose>
                <Button variant="outline">Close</Button>
              </DrawerClose>
              <Button leadingIcon="edit">Edit employee</Button>
            </DrawerFooter>
          </DrawerContent>
        )}
      </Drawer>
    </>
  );
}
