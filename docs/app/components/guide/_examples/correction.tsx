import { GuideBubble } from "@/registry/ui/guide";

/** What the helper says when what the person did leads away from their goal: what they found, what fits, an offer. */
export function Correction() {
  return <GuideBubble text="Radio lets people pick one. For several, it's Checkbox. Want me to take you?" replies={["Show me", "I'll stay"]} />;
}
