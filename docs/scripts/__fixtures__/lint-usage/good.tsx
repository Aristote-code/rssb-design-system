// lint:usage fixture: correct RSSB usage. `npm run test:lint-usage` expects 0 findings.
// It also holds the near-misses the linter must NOT flag (anchors that look like hex,
// dynamic values, spreads, unitless style numbers, layout-only arbitrary values, icons
// named by a variable, icons labelled on their control).
import * as React from "react";
import Link from "next/link";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SideNavigationHeader } from "@/components/ui/side-navigation";

export function ClaimFormActions({ saving }: { saving: boolean }) {
  return (
    <div className="flex flex-wrap justify-end gap-8 border-t border-default pt-24">
      <Button variant="outline">Back</Button>
      <Button variant="secondary">Save draft</Button>
      <Button type="submit" form="claim-form" loading={saving} trailingIcon="arrow-right">
        Submit claim
      </Button>
    </div>
  );
}

export function MemberCard({ name, variant }: { name: string; variant: ButtonVariant }) {
  const headingId = React.useId();
  return (
    <section
      aria-labelledby={headingId}
      className="rounded-lg bg-surface p-24 text-primary shadow-subtle"
      style={{ opacity: 1, zIndex: 1, margin: 0, flexGrow: 1 }}
    >
      <h2
        id={headingId}
        className="text-feature-bold"
      >
        {name}
      </h2>
      <p className="text-secondary">Member since 2019. Contributions up to date.</p>
      <a href="#add-dependant" className="text-link">
        Add a dependant
      </a>
      <a href="#feed">Latest updates</a>
      <div className="grid grid-cols-[1fr_auto] items-center gap-12">
        <Button variant={variant} size="sm">
          View details
        </Button>
        <Button iconOnly variant="ghost" size="sm" aria-labelledby={headingId}>
          <Icon name="search-normal" />
        </Button>
      </div>
    </section>
  );
}

const rowActionProps = { "aria-label": "Edit dependant" };

export function DependantRow({ onEdit }: { onEdit: () => void }) {
  return (
    <tr className="hover:bg-subtle">
      <td className="px-12 text-primary">Uwase Aline</td>
      <td className="w-button-sm-height">
        <Button iconOnly variant="ghost" size="sm" onClick={onEdit} {...rowActionProps}>
          <Icon name="edit" />
        </Button>
      </td>
      <td>
        <Button asChild variant="tertiary" size="sm" data-testid="claims-link">
          <Link href="/claims">View claims</Link>
        </Button>
      </td>
    </tr>
  );
}

export function StatusNote({ tone }: { tone: "success" | "warning" | "error" }) {
  const colour = `var(--rssb-text-${tone})`;
  return (
    <p role="status" style={{ color: colour, "--note-gap": "var(--rssb-space-4)" } as React.CSSProperties}>
      <span style={{ marginInlineEnd: "var(--note-gap)" }}>Contribution received.</span>
    </p>
  );
}

export function PaymentStatus({ paid, statusIcon }: { paid: boolean; statusIcon: IconName }) {
  return (
    <div className="flex items-center gap-8">
      <Icon name={statusIcon} size={16} />
      <Icon name="tick-circle" aria-label={paid ? "Paid" : "Not paid"} />
      <Icon name={paid ? "status-success" : "status-error"} />
      <Icon name="status-warning" size={16} aria-label="Due soon" />
      <Icon name="status-info" />
      <Icon name="chevron-down" size={24} className="text-icon-default" />
      <span className="flex items-center gap-4 text-secondary">
        <Icon name="calendar" size={16} />
        Due 15 December
      </span>
      <Link href="/notifications" aria-label="Open notifications">
        <Icon name="notification" />
      </Link>
      <Button asChild iconOnly variant="ghost" aria-label="Back to claims">
        <Link href="/claims">
          <Icon name="arrow-left" />
        </Link>
      </Button>
      <Button variant="tertiary" leadingIcon="add">
        Add dependant
      </Button>
    </div>
  );
}

// Standalone icons (a card, a link that is a card, an empty state) are bulk (two-tone) in the brand colour.
export function BenefitCards() {
  return (
    <div className="grid gap-16">
      <div className="grid gap-12 rounded-lg bg-surface p-24">
        <Icon name="empty-wallet" variant="bulk" size={24} className="text-icon-brand" />
        <p className="text-content-bold text-primary">Pension contributions</p>
      </div>
      <Link href="/medical" className="flex items-center gap-12 rounded-lg bg-surface p-24 text-primary">
        <Icon name="health" variant="bulk" size={24} className="text-icon-brand" />
        Medical scheme
      </Link>
      <Button variant="outline" leadingIcon="document-download">
        Download statement
      </Button>
    </div>
  );
}

// Bold (solid) marks a selected or active state in a control (the variant follows the state, or the
// control states it) and solid marks outside controls (a filled rating star beside its words).
export function SavedToggle({ saved, onToggle }: { saved: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center gap-8">
      <Button iconOnly variant="ghost" aria-label="Save claim" aria-pressed={saved} onClick={onToggle}>
        <Icon name="save-2" variant={saved ? "bold" : "linear"} />
      </Button>
      <Button iconOnly variant="ghost" aria-label="Mark as favourite" aria-pressed={saved} onClick={onToggle}>
        {saved ? <Icon name="star" variant="bold" /> : <Icon name="star" />}
      </Button>
      <Link href="/home" aria-current="page" className="flex items-center gap-4 text-primary">
        <Icon name="home" variant="bold" />
        Home
      </Link>
      <p className="flex items-center gap-4 text-content-regular text-primary">
        <Icon name="star" variant="bold" size={16} />
        Rated 4 of 5
      </p>
    </div>
  );
}

// Parts are checked against their own props; raw inputs that no component replaces are fine.
export function ContactForm({ token, onDelete }: { token: string; onDelete: () => void }) {
  return (
    <form className="grid gap-24" noValidate>
      <input type="hidden" name="csrf" value={token} />
      <Input label="Phone number" type="tel" name="phone" autoComplete="tel" />
      <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required>
        <Input label="Year" inputMode="numeric" name="year" />
      </Fieldset>
      <input type="file" name="receipt" accept="application/pdf" />
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="ghost" size="sm" iconOnly aria-label="More actions for claim CLM-0142">
            <Icon name="more" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem leadingIcon="eye">View claim</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={onDelete}>
            Delete claim
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </form>
  );
}

export function SummaryBand() {
  return (
    <section className="flex flex-col gap-16 rounded-xl bg-gradient-brand p-24 text-on-primary">
      <p>Contribute voluntarily and build a stronger pension.</p>
      <Button variant="on-brand">Start contributing</Button>
    </section>
  );
}

export function DeskHeader() {
  return <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Claims desk" subtitle="RSSB" />;
}
