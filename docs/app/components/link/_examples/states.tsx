import { Link } from "@/registry/ui/link";

export function LinkStates() {
  return (
    <p className="max-w-measure-narrow text-content-regular text-primary">
      Need help? <Link href="#help">Contact RSSB support</Link> or <Link href="#branches">find a branch near you</Link>.
    </p>
  );
}
