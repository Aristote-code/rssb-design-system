import { Link } from "@/registry/ui/link";
import { ScrollArea } from "@/registry/ui/scroll-area";

const FACILITIES = [
  ["Kibagabaga District Hospital", "Gasabo, 2.1 km"],
  ["King Faisal Hospital", "Gasabo, 3.4 km"],
  ["Remera Health Centre", "Gasabo, 1.2 km"],
  ["CHUK", "Nyarugenge, 5.8 km"],
  ["Kacyiru Police Hospital", "Gasabo, 2.9 km"],
  ["Muhima District Hospital", "Nyarugenge, 6.0 km"],
  ["Kicukiro Health Centre", "Kicukiro, 7.3 km"],
  ["Masaka District Hospital", "Kicukiro, 11.4 km"],
];

/* Health facility finder: the results scroll beside the map; each row is a link. */
export function FacilityResults() {
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea aria-label="Health facilities near you" className="max-h-menu-max-height">
        <ul className="m-0 flex list-none flex-col p-0">
          {FACILITIES.map(([name, where]) => (
            <li key={name} className="flex flex-col gap-4 border-b border-default px-16 py-12 last:border-b-0">
              <Link href="#facility" variant="standalone" size="sm" className="self-start">
                {name}
              </Link>
              <span className="text-caption-regular text-secondary">{where}</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
