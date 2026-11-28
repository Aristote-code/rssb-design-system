import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import { Link } from "@/registry/ui/link";
import { StatCard } from "@/registry/ui/stat-card";

/** Test fixture (not in the nav, not indexed): the card with every slot and trend x tone, the tile, and long labels, one per [data-case] cell, for tests/stat-card.test.mjs. */
export const metadata: Metadata = { title: "Stat card fixtures", robots: { index: false } };

const TRENDS = [
  { trend: "up", tone: undefined },
  { trend: "down", tone: undefined },
  { trend: "flat", tone: undefined },
  { trend: "down", tone: "positive" },
  { trend: "up", tone: "negative" },
  { trend: "up", tone: "neutral" },
] as const;

export default function StatCardFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Stat card fixtures</h1>
      <div data-case="simple" className="max-w-measure-narrow">
        <StatCard label="Members with an active pension" value="41,287" />
      </div>
      <div data-case="full" className="max-w-measure-narrow">
        <StatCard
          icon="document-text"
          label="To review"
          value="128"
          change="12"
          trend="up"
          changeContext="from yesterday"
          action={
            <Link href="#all" variant="standalone" size="sm" aria-label="View all applications to review">
              View all
            </Link>
          }
        />
      </div>
      <div data-case="action-no-icon" className="max-w-measure-narrow">
        <StatCard
          label="Documents to review"
          value="23"
          action={
            <Link href="#docs" variant="standalone" size="sm" aria-label="View all documents to review">
              View all
            </Link>
          }
        />
      </div>
      <ul className="m-0 grid list-none grid-cols-3 gap-16 p-0">
        {TRENDS.map((t) => (
          <li key={`${t.trend}-${t.tone ?? "auto"}`} data-case={`trend-${t.trend}-${t.tone ?? "auto"}`} className="grid">
            <StatCard label="Declarations" value="94%" change="3%" trend={t.trend} tone={t.tone} changeContext="vs last month" />
          </li>
        ))}
      </ul>
      <div data-case="banner">
        <StatCard variant="banner" icon="document-text" label="Pension applications to review" value="128" description="12 have waited more than 30 days" action={<Button variant="primary">Start reviewing</Button>} />
      </div>
      <div data-case="tile" className="w-max">
        <StatCard variant="tile" label="Survivor's benefit" value="1" />
      </div>
      <div data-case="long" lang="fr" className="max-w-measure-narrow">
        <StatCard
          icon="document-text"
          label="Demandes de pension en attente de vérification par un agent"
          value="RWF 1,284,000,000"
          change="12"
          trend="up"
          changeContext="par rapport à la même période de l'année dernière"
          text={{ up: "En hausse", down: "En baisse", flat: "Sans changement" }}
        />
      </div>
    </main>
  );
}
