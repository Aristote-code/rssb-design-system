import { Textarea, type TextareaProps } from "@/registry/ui/textarea";

/* Each state of one field. Hover and focus follow the pointer and the keyboard in a product; here
   data-force-field draws them still (a docs-only stylesheet), so every state can be seen at once. */
const reason = "The bill was for my son, who is on my medical scheme.";

const STATES: { name: string; props: Partial<TextareaProps>; force?: "hover" | "focus" }[] = [
  { name: "Default", props: { placeholder: "For example, the bill was for my son" } },
  { name: "Hover", props: { defaultValue: reason }, force: "hover" },
  { name: "Focus", props: { defaultValue: reason }, force: "focus" },
  { name: "Error", props: { defaultValue: "Son", error: "Say who the bill was for and why it should be paid" } },
  { name: "Over the limit", props: { defaultValue: `${reason} He was treated at Kibagabaga Hospital on 2 November 2026.`, characterLimit: 80 } },
  { name: "Disabled", props: { defaultValue: reason, disabled: true } },
  { name: "Read-only", props: { defaultValue: reason, readOnly: true } },
];

export function TextareaStates() {
  return (
    <div className="grid gap-24 sm:grid-cols-2">
      {STATES.map((s) => (
        <div key={s.name} data-state={s.name} data-force-field={s.force} className="grid min-w-0 content-start gap-8">
          <p className="text-caption-bold text-muted">{s.name}</p>
          <Textarea label="Reason for the claim" required rows={3} name={`reason-${s.name}`} {...s.props} />
        </div>
      ))}
    </div>
  );
}
