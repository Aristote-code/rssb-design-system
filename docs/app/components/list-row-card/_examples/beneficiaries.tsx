import { Avatar } from "@/registry/ui/avatar";
import { Button } from "@/registry/ui/button";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";

const beneficiaries = [
  { name: "Uwamahoro Marie", relation: "Spouse", share: "50%" },
  { name: "Ishimwe Kevin", relation: "Son", share: "25%" },
  { name: "Iradukunda Ange", relation: "Daughter", share: "25%" },
];

export function Beneficiaries() {
  return (
    <section aria-labelledby="beneficiaries-title" className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <h2 id="beneficiaries-title" className="m-0 text-content-bold text-primary">
          Ejo Heza beneficiaries
        </h2>
        <p className="m-0 text-caption-regular text-secondary">Who receives your savings if you die. The shares add up to 100%.</p>
      </div>
      <ListRowCardGroup aria-labelledby="beneficiaries-title">
        {beneficiaries.map((b) => (
          <ListRowCard
            key={b.name}
            avatar={<Avatar name={b.name} decorative />}
            title={b.name}
            description={b.relation}
            valueLabel="Share"
            value={b.share}
            action={
              <Button variant="tertiary" size="sm" aria-label={`Change ${b.name}'s share`}>
                Change
              </Button>
            }
          />
        ))}
      </ListRowCardGroup>
    </section>
  );
}
