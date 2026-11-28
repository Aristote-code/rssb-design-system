import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function MemberDashboard() {
  return (
    <div className="flex h-[calc(var(--rssb-space-64)_*_8)] w-full flex-col overflow-hidden rounded-xl border border-solid border-default bg-page">
      <div className="flex flex-1 flex-col gap-16 overflow-y-auto p-16">
        <div className="flex flex-col gap-4">
          <p className="m-0 text-caption-regular text-secondary">Muraho, Habimana</p>
          <h2 className="m-0 text-feature-bold text-primary">Your contributions</h2>
        </div>
        <div className="flex flex-col gap-4 rounded-lg border border-solid border-default bg-surface p-16">
          <p className="m-0 text-caption-regular text-secondary">Total saved for your pension</p>
          <p className="m-0 text-hero-bold text-primary">RWF 2,486,300</p>
          <p className="m-0 text-caption-regular text-secondary">Last payment: 30 October 2026, by Umucyo Builders Ltd</p>
        </div>
        <div className="flex flex-col gap-4 rounded-lg border border-solid border-default bg-surface p-16">
          <p className="m-0 text-content-bold text-primary">Maternity leave claim</p>
          <p className="m-0 text-caption-regular text-secondary">We need your child&apos;s birth certificate.</p>
        </div>
      </div>
      <BottomNavigation position="static" aria-label="Member app home">
        <BottomNavigationItem href="#home" icon="home-3" current>
          Home
        </BottomNavigationItem>
        <BottomNavigationItem href="#contributions" icon="wallet-money">
          Contributions
        </BottomNavigationItem>
        <BottomNavigationItem href="#claims" icon="document-text" count={1} countLabel="needs an answer">
          Claims
        </BottomNavigationItem>
        <BottomNavigationItem href="#profile" icon="profile-circle">
          Profile
        </BottomNavigationItem>
      </BottomNavigation>
    </div>
  );
}
