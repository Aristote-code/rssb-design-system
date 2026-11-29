// IMISANZU member portal, Gen 1: the home dashboard (Figma 327:3691), half moved to RSSB components
// but still wrong. Deliberately faulty: a proof fixture for rssb. Do not copy. Seen in the inventory:
// top nav pills with a hamburger of its own, an indigo promo banner with two calls to action, a
// greeting, six figures in a hand-written grid, a chart with no summary, alerts stacked at the top.
// rssb-pattern: dashboard
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Chart } from "@/components/ui/chart";
import { StatCard } from "@/components/ui/stat-card";
import { Icon } from "@/components/ui/icon";

export default function MemberDashboard() {
  return (
    <div className="min-h-screen bg-subtle">
      <header className="flex items-center gap-24 bg-surface px-32 py-16 shadow-subtle">
        <button aria-label="Menu" className="p-8">
          <Icon name="menu" />
        </button>
        <span className="text-highlight-medium text-link">RSSB</span>
        <nav className="flex gap-8">
          <a href="/" className="rounded-full border border-primary px-16 py-8 text-caption-regular text-link">Home</a>
          <a href="/services" className="rounded-full px-16 py-8 text-caption-regular text-secondary">Services</a>
          <a href="/settings" className="rounded-full px-16 py-8 text-caption-regular text-secondary">Settings</a>
        </nav>
      </header>
      <div className="flex flex-col gap-24 p-32">
        <h1 className="text-heading-4">Welcome Back, Jean!</h1>
        <Alert variant="warning" title="Your Phone Number Is Not Verified">Verify it to receive payment messages.</Alert>
        <Alert variant="info" title="New Services Available">Ejo Heza is now in the app.</Alert>
        <div className="rounded-xl bg-gradient-to-r from-[#3F35D6] to-[#6C63FF] p-32 text-on-primary">
          <p className="text-feature-bold">Save for your future with Ejo Heza</p>
          <div className="mt-16 flex gap-12">
            <Button>Join Now</Button>
            <Button>Learn More</Button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-24">
          <StatCard label="Pension Savings" value="1,284,000" change="4%" />
          <StatCard label="Contributions" value="36 months" />
          <StatCard label="Medical Claims" value="2" />
          <StatCard label="Maternity" value="None" />
          <StatCard label="Ejo Heza" value="84,000" />
          <StatCard label="Dependants" value="3" />
        </div>
        <Chart variant="line" data={[]} series={[{ key: "c", label: "Contributions" }]} />
      </div>
    </div>
  );
}
