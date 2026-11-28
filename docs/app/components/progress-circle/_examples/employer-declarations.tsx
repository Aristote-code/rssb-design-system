import { ProgressCircle } from "@/registry/ui/progress-circle";

export function EmployerDeclarations() {
  return (
    <ul aria-label="November declarations" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-3">
      <li className="flex justify-center">
        <ProgressCircle value={42} max={48} valueText="42/48" label="Employees declared" />
      </li>
      <li className="flex justify-center">
        <ProgressCircle value={88} label="Contributions paid" />
      </li>
      <li className="flex justify-center">
        <ProgressCircle value={3} max={4} valueText="3 of 4" label="Branches submitted" />
      </li>
    </ul>
  );
}
