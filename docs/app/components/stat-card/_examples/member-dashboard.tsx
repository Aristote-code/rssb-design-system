import { Link } from "@/registry/ui/link";
import { StatCard } from "@/registry/ui/stat-card";

export function MemberFigures() {
  return (
    <ul aria-label="Your savings" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-2">
      <li className="grid">
        <StatCard
          icon="security-safe"
          label="Months of pension contributions"
          value="319"
          action={
            <Link href="#contributions" variant="standalone" size="sm" aria-label="View your contributions">
              View
            </Link>
          }
        />
      </li>
      <li className="grid">
        <StatCard icon="wallet-add" label="Ejo Heza savings" value="RWF 186,400" change="RWF 12,000" trend="up" changeContext="this year" />
      </li>
    </ul>
  );
}
