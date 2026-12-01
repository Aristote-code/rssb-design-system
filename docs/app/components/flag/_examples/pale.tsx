import { Flag } from "@/registry/ui/flag";

/* Flags with white in them keep their round edge on a white surface: the hairline ring inside the edge. */
export function PaleFlags() {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-24 p-0 text-content-regular text-primary">
      <li className="flex items-center gap-8">
        <Flag code="GB" />
        United Kingdom
      </li>
      <li className="flex items-center gap-8">
        <Flag code="FR" />
        France
      </li>
      <li className="flex items-center gap-8">
        <Flag code="SO" />
        Somalia
      </li>
    </ul>
  );
}
