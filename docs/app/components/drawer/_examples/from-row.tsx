"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerFooter, DrawerHeader, DrawerTitle } from "@/registry/ui/drawer";
import { Link } from "@/registry/ui/link";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

type Employee = { name: string; id: string; role: string; salary: string; since: string; upToDate: boolean };
const EMPLOYEES: Employee[] = [
  { name: "Uwimana Claudine", id: "RSSB-2041 7730", role: "Human resources officer", salary: "650,000 RWF", since: "March 2019", upToDate: true },
  { name: "Habimana Jean", id: "RSSB-1987 2215", role: "Driver", salary: "220,000 RWF", since: "June 2021", upToDate: false },
  { name: "Mukamana Alice", id: "RSSB-3310 0458", role: "Accountant", salary: "540,000 RWF", since: "January 2024", upToDate: true },
];

const hashOf = (e: Employee) => `employee-${e.id.replace(/\W+/g, "-").toLowerCase()}`;

export function EmployeeRows() {
  const [current, setCurrent] = React.useState<Employee | null>(null);
  // The drawer follows the address: a row's link sets it, closing the drawer clears it.
  React.useEffect(() => {
    const follow = () => setCurrent(EMPLOYEES.find((e) => `#${hashOf(e)}` === window.location.hash) ?? null);
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  const close = () => {
    setCurrent(null);
    history.replaceState(null, "", window.location.pathname + window.location.search);
  };
  return (
    <>
      <Table>
        <TableCaption visuallyHidden>Employees of Kigali Heights Ltd</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Job title</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {EMPLOYEES.map((e) => (
            <TableRow key={e.id}>
              <TableCell primary>
                {/* The name is the link to the employee: its address opens the drawer. */}
                <Link variant="cell" href={`#${hashOf(e)}`}>
                  {e.name}
                </Link>
              </TableCell>
              <TableCell>{e.role}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Drawer open={current !== null} onOpenChange={(open) => !open && close()}>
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
