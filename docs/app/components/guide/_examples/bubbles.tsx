import { GuideBubble, type GuideSurface } from "@/registry/ui/guide";

const STATES = [
  { id: "say", label: "One sentence", text: "Checkbox is right here: give it a click." },
  { id: "remark", label: "A remark", text: "Nice." },
  { id: "ask", label: "A question", text: "That's Radio, not Checkbox. Want me to take you back?", replies: ["Show me", "I'll stay"] },
  { id: "reply", label: "The reply field", text: "Here's how to install it.", field: true },
];

/** The helper's bubble in its states, on one surface. */
export function Bubbles({ surface }: { surface: GuideSurface }) {
  return (
    <ul aria-label={surface === "inverse" ? "The bubble on its dark surface" : "The bubble on the light surface"} className="m-0 flex list-none flex-col items-start gap-24 p-0">
      {STATES.map((s) => (
        <li key={s.id} data-case={`${surface}-${s.id}`} className="flex flex-col gap-8">
          <span className="text-caption-medium text-secondary">{s.label}</span>
          <GuideBubble surface={surface} text={s.text} replies={s.replies} field={s.field} />
        </li>
      ))}
    </ul>
  );
}

/** Both surfaces side by side, for choosing. */
export function BubbleSurfaces() {
  return (
    <div className="flex flex-wrap justify-center gap-48">
      <div className="flex flex-col gap-16">
        <span className="text-content-bold text-primary">Dark</span>
        <Bubbles surface="inverse" />
      </div>
      <div className="flex flex-col gap-16">
        <span className="text-content-bold text-primary">Light</span>
        <Bubbles surface="raised" />
      </div>
    </div>
  );
}
