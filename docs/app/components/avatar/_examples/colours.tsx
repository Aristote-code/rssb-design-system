import { Avatar } from "@/registry/ui/avatar";

/* Eight people, one of each colour: the avatar picks it from the name. */
const PEOPLE = [
  "Mugabo Robert",
  "Kamanzi Sandra",
  "Uwase Mutoni",
  "Uwimana Marie Claire",
  "Ingabire Marie",
  "Mutesi Aline",
  "Mugisha Eric",
  "Habimana Eric",
];

export function PersonColours() {
  return (
    <ul aria-label="Reviewers" className="grid gap-12 sm:grid-cols-2">
      {PEOPLE.map((name) => (
        <li key={name} className="flex items-center gap-8 text-caption-regular text-primary">
          <Avatar size="xs" name={name} decorative />
          {name}
        </li>
      ))}
    </ul>
  );
}
