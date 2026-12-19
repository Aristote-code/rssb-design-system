# Promo card: rules for agents

One invitation to a member on the brand gradient, with one action: the side menu's card (`variant="compact"`) or a banner in the content (`variant="banner"`). Facts (props, values, tokens) are in [promo-card.spec.json](promo-card.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/promo-card.tsx` to `components/ui/promo-card.tsx` unchanged (it needs the Button, the Icon files and `lib/cn.ts`), then:

```tsx
import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/ui/promo-card";

export function VoluntaryInvite({ onDismiss }: { onDismiss: () => void }) {
  return (
    <PromoCard
      variant="compact"
      title="Want to go further?"
      description="Contribute voluntarily and build a stronger pension."
      action={<Button variant="on-brand">Start contributing</Button>}
      onDismiss={onDismiss}
    />
  );
}
```

## Rules

1. **Member products only.** It sells something to a member (the voluntary scheme, a new service). Never in a staff (back office) menu or screen.
2. **One at a time.** One card in a side menu (`SideNavigationFooter promo`), or one banner in the content; never two, and never a banner promoting what the menu card already promotes. The content keeps one gradient surface: a banner never sits beside a [MemberSummary](member-summary.md) (`global/two-gradients`); the menu card beside it is allowed.
3. **In the side menu,** pass it to `SideNavigationFooter promo`: it sits at the foot, above the footer's links and the User chip; the items scroll between the header and it; on a short window it gives way first, so the items keep three rows on screen; the collapsed rail never shows it; in a drawer it sits at the foot.
4. **One action, `on-brand`.** The action is one [Button](button.md), `<Button variant="on-brand">` (the flat accent with the white focus ring; a gradient button would vanish on the gradient), a link inside it when it goes to a page. Never a second button, never the primary Button on the card (lint `on-brand-surface` keeps on-brand on a gradient).
5. **Dismissible in the menu.** The compact card has Dismiss by default (a 36 icon-only `on-brand-ghost` Button named "Dismiss", `text={{ dismiss }}` to translate); remember the choice in `onDismiss` and stop rendering it. When it goes, focus moves to the next thing on the page. A banner takes `dismissible` when the person may not want it.
6. **Words:** a title that invites ("Want to go further?"), one sentence on what the person gets, a verb on the button ("Start contributing"). Sentence case, from the translation files; the card grows with the words.
7. **A picture** (`media`, banner only) is decorative (`alt=""`), may rise past the top edge, and goes below 768.
8. **Never restyle.** `className` is for layout only (margin, width, flex); the gradient, radius, underline and colours come from the component.

## Good examples

### The side menu's card

```tsx
import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/ui/promo-card";
import { SideNavigationFooter, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function MemberMenuFooter({ show, hide }: { show: boolean; hide: () => void }) {
  return (
    <SideNavigationFooter
      promo={
        show ? (
          <PromoCard
            variant="compact"
            title="Want to go further?"
            description="Contribute voluntarily and build a stronger pension."
            action={
              <Button variant="on-brand" asChild>
                <a href="/voluntary">Start contributing</a>
              </Button>
            }
            onDismiss={hide}
          />
        ) : null
      }
    >
      <SideNavigationSection>
        <SideNavigationItem href="/help" icon="message-question">
          Help and support
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigationFooter>
  );
}
```

### A banner on a member's services page

```tsx
import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/ui/promo-card";

export function SchemeBanner() {
  return (
    <PromoCard
      variant="banner"
      title="Save for your retirement"
      description="Join the voluntary scheme from 500 RWF a month, on top of what your employer pays."
      action={
        <Button variant="on-brand" asChild>
          <a href="/voluntary">Join the scheme</a>
        </Button>
      }
    />
  );
}
```

### A banner with a picture, dismissible

```tsx
import { NoContributionsIllustration } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/ui/promo-card";

export function MobileMoneyBanner({ hide }: { hide: () => void }) {
  return (
    <PromoCard
      variant="banner"
      title="Pay your contributions by mobile money"
      description="Link your phone once and pay each month in a few taps."
      action={<Button variant="on-brand">Link my phone</Button>}
      media={<NoContributionsIllustration />}
      dismissible
      onDismiss={hide}
    />
  );
}
```

### Translated

```tsx
import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/ui/promo-card";

export function InviteFr() {
  return (
    <div lang="fr">
      <PromoCard
        variant="compact"
        title="Envie d'aller plus loin ?"
        description="Cotisez volontairement pour une pension plus solide."
        action={<Button variant="on-brand">Commencer à cotiser</Button>}
        text={{ dismiss: "Fermer" }}
      />
    </div>
  );
}
```

## Bad examples, with the fix

### A hand-made gradient card

```tsx bad on-brand-surface hand-gradient
import { Button } from "@/components/ui/button";

export function Invite() {
  return (
    <div className="rounded-md bg-[image:linear-gradient(0deg,var(--rssb-bg-brand-accent),var(--rssb-bg-primary))] p-16">
      <p>Want to go further?</p>
      <Button variant="on-brand">Start contributing</Button>
    </div>
  );
}
```

Fix: the PromoCard draws the brand gradient; its action is `on-brand` inside it.

### Two gradient surfaces in the content

```tsx bad
import { Button } from "@/components/ui/button";
import { MemberSummary } from "@/components/ui/member-summary";
import { PageHeader } from "@/components/ui/page-header";
import { PromoCard } from "@/components/ui/promo-card";

export function Home() {
  return (
    <>
      <PageHeader title="Home" hideTitle />
      <MemberSummary name="Habimana Eric" facts={[{ label: "RSSB number", value: "10512288K" }]} />
      <PromoCard variant="banner" title="Save for your retirement" description="Join the voluntary scheme." action={<Button variant="on-brand">Join the scheme</Button>} />
    </>
  );
}
```

Fix: one gradient surface in the content (`global/two-gradients`): keep the MemberSummary and put the invitation in the side menu's card (`SideNavigationFooter promo`).

### The old prop name

```tsx bad unknown-prop
import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/ui/promo-card";

export function Invite() {
  return <PromoCard size="compact" title="Want to go further?" description="Contribute voluntarily and build a stronger pension." action={<Button variant="on-brand">Start contributing</Button>} />;
}
```

Fix: `variant="compact"` (or `"banner"`). Compact and banner are two looks, not two sizes; the old size prop still works for one release, and `npm run lint:usage` names the new prop.

### Dismiss's name in its own prop

```tsx bad unknown-prop
import { PromoCard } from "@/components/ui/promo-card";
import { Button } from "@/components/ui/button";

export function VoluntarySavings() {
  return (
    <PromoCard
      variant="compact"
      lang="rw"
      title="Murashaka gukomeza?"
      description="Mutange imisanzu ku bushake mwubake pansiyo ikomeye."
      action={<Button variant="on-brand">Tangira gutanga</Button>}
      dismissLabel="Funga"
    />
  );
}
```

Fix: `text={{ dismiss: "Funga" }}`. The card's own words go in `text`; the title, description and action stay yours. The old prop still works for one release.
