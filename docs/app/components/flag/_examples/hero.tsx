import { Flag } from "@/registry/ui/flag";

/* A country beside its flag: the name or the code always written, the flag decorative. */
export function CountryLines() {
  return (
    <ul className="m-0 flex list-none flex-col gap-12 p-0 text-content-regular text-primary">
      <li className="flex items-center gap-8">
        <Flag code="RW" />
        Rwanda
      </li>
      <li className="flex items-center gap-8">
        <Flag code="KE" />
        Kenya
      </li>
      <li className="flex items-center gap-8">
        <Flag code="BE" />
        Belgium
      </li>
    </ul>
  );
}
