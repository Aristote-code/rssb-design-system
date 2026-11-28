import { Link } from "@/registry/ui/link";

export function ContributionRatesSentence() {
  return (
    <p className="max-w-measure-narrow text-content-regular text-primary">
      Employers pay 3% of gross salary for the pension scheme. Read the <Link href="#rates">contribution rates</Link> before you declare.
    </p>
  );
}
