import { Divider } from "@/registry/ui/divider";

export function SemanticSeparator() {
  return (
    <div className="grid gap-16 text-content-regular text-primary">
      <p>Your declaration for November is ready to send.</p>
      <Divider decorative={false} />
      <p>Declarations you sent before</p>
    </div>
  );
}
