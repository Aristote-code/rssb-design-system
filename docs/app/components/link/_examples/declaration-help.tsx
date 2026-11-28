import { Link } from "@/registry/ui/link";

export function DeclarationHelp() {
  return (
    <div className="grid max-w-measure-narrow gap-8">
      <h4 className="text-content-bold text-primary">Declare November contributions</h4>
      <p className="text-content-regular text-secondary">
        Declare every employee paid in November by 15 December. Late declarations pay a 10% penalty, as set out in the{" "}
        <Link href="#penalties">rules on late payment</Link>.
      </p>
    </div>
  );
}
