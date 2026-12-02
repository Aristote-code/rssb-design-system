import { GuideOrb, type GuideOrbState } from "@/registry/ui/guide";

const STATES: { state: GuideOrbState; label: string; look?: { x: number; y: number } }[] = [
  { state: "resting", label: "Resting" },
  { state: "listening", label: "Listening" },
  { state: "thinking", label: "Thinking" },
  { state: "travelling", label: "Travelling", look: { x: 1, y: 0 } },
  { state: "pointing", label: "Pointing", look: { x: -1, y: 0 } },
  { state: "pleased", label: "Pleased" },
  { state: "unsure", label: "Unsure" },
];

export function OrbStates() {
  return (
    <ul aria-label="The orb's states" className="m-0 flex list-none flex-wrap justify-center gap-32 p-0">
      {STATES.map((s) => (
        <li key={s.state} data-case={s.state} className="flex flex-col items-center gap-8">
          <GuideOrb state={s.state} look={s.look} />
          <span className="text-caption-medium text-secondary">{s.label}</span>
        </li>
      ))}
    </ul>
  );
}
