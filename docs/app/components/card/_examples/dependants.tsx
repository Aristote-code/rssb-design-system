import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

const DEPENDANTS = [
  { id: "d1", name: "Uwase Diane", detail: "Daughter, born 12 March 2015" },
  { id: "d2", name: "Mugisha Eric", detail: "Son, born 2 August 2018" },
  { id: "d3", name: "Mukamana Grace", detail: "Spouse" },
];

export function DependantsList() {
  return (
    <ul className="m-0 grid list-none gap-12 p-0" aria-label="Dependants">
      {DEPENDANTS.map((d) => (
        <li key={d.id}>
          <Card padding="md">
            <CardHeader
              action={
                <Button variant="tertiary" size="sm" aria-label={`Change ${d.name}`}>
                  Change
                </Button>
              }
            >
              <CardTitle>{d.name}</CardTitle>
              <CardDescription>{d.detail}</CardDescription>
            </CardHeader>
            {/* RSSB-GAP: component · Badge · card/_examples/dependants.tsx · none · each dependant's cover status ("Covered") belongs in a Badge, being built in parallel */}
          </Card>
        </li>
      ))}
    </ul>
  );
}
