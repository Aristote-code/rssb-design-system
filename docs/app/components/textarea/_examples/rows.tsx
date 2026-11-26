import { Textarea } from "@/registry/ui/textarea";

export function ShortAndLongAnswers() {
  return (
    <div className="grid gap-24">
      <Textarea label="Name of the hospital or clinic" rows={2} required name="facility" />
      <Textarea label="Treatment you received" hint="Include the dates of each visit" rows={8} required name="treatment" />
    </div>
  );
}
