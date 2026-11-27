import { Avatar } from "@/registry/ui/avatar";

const MEMBERS = [
  { name: "Uwase Mutoni", number: "RSSB 1029 4471" },
  { name: "Habimana Eric", number: "RSSB 1031 0082" },
  { name: "Mukamana Alice", number: "RSSB 1027 5519" },
  { name: "Nshimiyimana Jean Bosco", number: "RSSB 1033 7140" },
];

export function MembersList() {
  return (
    <ul aria-label="Members" className="grid">
      {MEMBERS.map((m) => (
        <li key={m.number} className="flex items-center gap-12 border-b border-default py-12">
          <Avatar size="md" name={m.name} decorative />
          <span className="flex min-w-0 flex-col">
            <span className="text-caption-bold text-primary">{m.name}</span>
            <span className="text-caption-regular text-secondary">{m.number}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
