import { Input } from "@/registry/ui/input";

/* Every state side by side. Docs only: data-force-field draws hover and focus statically
   (states.css on this page); in a product they follow the pointer and keyboard. */
const STATES = [
  { id: "default", label: "Default" },
  { id: "hover", label: "Hover" },
  { id: "focus", label: "Focus" },
  { id: "error", label: "Error" },
  { id: "disabled", label: "Disabled" },
  { id: "read-only", label: "Read-only" },
] as const;

export function InputStates() {
  return (
    <div className="grid gap-24 sm:grid-cols-2">
      {STATES.map((state) => (
        <div
          key={state.id}
          data-state={state.id}
          data-force-field={state.id === "hover" || state.id === "focus" ? state.id : undefined}
          className="grid min-w-0 content-start gap-8"
        >
          <p className="text-caption-bold text-muted">{state.label}</p>
          <Input
            label="Member ID"
            hint="8 digits, on your card"
            required
            name="memberId"
            inputMode="numeric"
            defaultValue={state.id === "default" ? undefined : "4002173"}
            error={state.id === "error" ? "Enter your member ID as it appears on your card: 8 digits" : undefined}
            disabled={state.id === "disabled"}
            readOnly={state.id === "read-only"}
          />
        </div>
      ))}
    </div>
  );
}
