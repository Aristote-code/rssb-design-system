import { Avatar } from "@/registry/ui/avatar";
import { ScrollArea } from "@/registry/ui/scroll-area";

const EMPLOYEES = [
  ["Uwase Mutoni", "Accountant"],
  ["Mugisha Eric", "Site engineer"],
  ["Ingabire Alice", "Human resources"],
  ["Habimana Jean", "Driver"],
  ["Niyonsaba Claire", "Procurement"],
  ["Kamanzi Paul", "Electrician"],
  ["Mukamana Grace", "Receptionist"],
  ["Nshimiyimana Samuel", "Mason"],
  ["Uwimana Diane", "Quantity surveyor"],
  ["Bizimana Patrick", "Security"],
];

/* Employer portal: the employees on a card scroll inside it; the edges fade while more is hidden. */
export function EmployeeList() {
  return (
    <div className="flex flex-col gap-12 rounded-lg border border-default bg-surface p-16">
      <p className="m-0 text-content-bold text-primary">Employees (10)</p>
      <ScrollArea aria-label="Employees" className="max-h-menu-max-height">
        <ul className="m-0 flex list-none flex-col gap-12 p-0 pe-8">
          {EMPLOYEES.map(([name, role]) => (
            <li key={name} className="flex items-center gap-12">
              <Avatar name={name} size="sm" decorative />
              <div className="flex min-w-0 flex-col">
                <span className="text-caption-bold text-primary">{name}</span>
                <span className="text-caption-regular text-secondary">{role}</span>
              </div>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
