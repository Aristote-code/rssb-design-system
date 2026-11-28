import { Button } from "@/registry/ui/button";
import { Card, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { Icon } from "@/registry/ui/icon";
import { ProgressCircle } from "@/registry/ui/progress-circle";

const steps = [
  { label: "Personal details", done: true },
  { label: "Contact details", done: true },
  { label: "Bank account", done: true },
  { label: "Next of kin", done: false },
  { label: "Beneficiaries", done: false },
];

export function ProfileCompleteness() {
  const done = steps.filter((s) => s.done).length;
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Complete your profile</CardTitle>
      </CardHeader>
      <div className="flex flex-col items-center gap-24 sm:flex-row sm:items-start">
        <ProgressCircle value={done} max={steps.length} valueText={`${Math.round((done / steps.length) * 100)}%`} label="Profile complete" />
        <ul className="m-0 flex flex-1 list-none flex-col gap-8 p-0">
          {steps.map((s) => (
            <li key={s.label} className="flex items-center gap-8 text-caption-regular text-primary">
              <Icon name={s.done ? "tick-circle" : "clock"} size={20} className={s.done ? "text-success" : "text-icon-default"} />
              {s.label}
              <span className="sr-only">{s.done ? ", done" : ", to do"}</span>
            </li>
          ))}
        </ul>
      </div>
      <CardFooter>
        <Button variant="link" size="sm">
          Add next of kin
        </Button>
      </CardFooter>
    </Card>
  );
}
