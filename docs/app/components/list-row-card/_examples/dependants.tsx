import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";

const dependants = [
  { name: "Uwamahoro Marie", facts: "Spouse · National ID ending 0022", status: null },
  { name: "Ishimwe Kevin", facts: "Son · Born 12 March 2015", status: null },
  { name: "Iradukunda Ange", facts: "Daughter · Born 4 July 2018", status: "Birth certificate needed" },
];

export function Dependants() {
  return (
    <section aria-labelledby="dependants-title" className="flex flex-col gap-16">
      <div className="flex items-center justify-between gap-16">
        <h2 id="dependants-title" className="m-0 text-content-bold text-primary">
          Dependants
        </h2>
        <Button variant="outline" size="sm" leadingIcon="add">
          Add dependant
        </Button>
      </div>
      <ListRowCardGroup aria-labelledby="dependants-title">
        {dependants.map((d) => (
          <ListRowCard
            key={d.name}
            avatar={<Avatar name={d.name} decorative />}
            title={d.name}
            description={d.facts}
            badge={
              d.status ? (
                <Badge variant="warning" showDot>
                  {d.status}
                </Badge>
              ) : undefined
            }
            action={
              <Button variant="tertiary" size="sm" aria-label={`Edit ${d.name}`}>
                Edit
              </Button>
            }
          />
        ))}
      </ListRowCardGroup>
    </section>
  );
}
