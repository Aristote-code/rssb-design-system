import { Avatar } from "@/registry/ui/avatar";

const DEPENDANTS = [
  { name: "Uwase Diane", relation: "Daughter, born 12 March 2014" },
  { name: "Iradukunda Kevin", relation: "Son, born 4 July 2017" },
  { name: "Mutoni Grace", relation: "Spouse" },
];

export function Dependants() {
  return (
    <section aria-labelledby="dependants-title" className="grid gap-16">
      <h3 id="dependants-title" className="text-content-bold text-primary">
        Dependants
      </h3>
      <ul className="grid gap-16">
        {DEPENDANTS.map((d) => (
          <li key={d.name} className="flex items-center gap-16">
            <Avatar size="lg" name={d.name} decorative />
            <span className="flex min-w-0 flex-col">
              <span className="text-content-accent text-primary">{d.name}</span>
              <span className="text-caption-regular text-secondary">{d.relation}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
