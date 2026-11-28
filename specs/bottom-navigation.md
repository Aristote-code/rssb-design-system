# Bottom navigation: rules for agents

Facts (props, values, tokens) are in [bottom-navigation.spec.json](bottom-navigation.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/bottom-navigation.tsx` to `components/ui/bottom-navigation.tsx` unchanged (it uses the RSSB Icon), then:

```tsx
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

export function MemberAppNavigation() {
  return (
    <BottomNavigation className="lg:hidden">
      <BottomNavigationItem href="/" icon="home-3" current>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="/contributions" icon="wallet-money">
        Contributions
      </BottomNavigationItem>
      <BottomNavigationItem href="/profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
```

## Rules

1. **Where.** The member and pensioner apps on phones, on every main page. From 1024 the Side navigation takes over: `className="lg:hidden"`. Officer and employer tools use the Side navigation at every width.
2. **Three to five items.** The app's main pages, Home first, Profile last. The rest goes in Profile or a More page. Two destinations are Tabs inside a page.
3. **Labels.** One word, sentence case, from the translation files. Every item has a label; never icons alone.
4. **Current.** Exactly one item `current`, from the route. The component draws the bold icon; never pass your own icon style.
5. **Counts.** `count` only for things the member must act on (a claim waiting for a document), with `countLabel` saying what the number means; `dot` for something new to look at.
6. **Room.** It is fixed to the window: leave space under the page's content (`pb-64` on the page's main element). Hide it in focused flows (a claim form, a payment) that have their own buttons.
7. **Never restyle.** `className` is for layout only (`lg:hidden`, margin).

## Good examples

### Member app

```tsx
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

export function MemberNavigation() {
  return (
    <BottomNavigation className="lg:hidden">
      <BottomNavigationItem href="/" icon="home-3" current>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="/contributions" icon="wallet-money">
        Contributions
      </BottomNavigationItem>
      <BottomNavigationItem href="/claims" icon="document-text" count={1} countLabel="needs an answer">
        Claims
      </BottomNavigationItem>
      <BottomNavigationItem href="/card" icon="personalcard">
        Card
      </BottomNavigationItem>
      <BottomNavigationItem href="/profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
```

### Pensioner app with a dot

```tsx
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

export function PensionerNavigation() {
  return (
    <BottomNavigation className="lg:hidden">
      <BottomNavigationItem href="/" icon="home-3">
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="/pension" icon="wallet" current>
        Pension
      </BottomNavigationItem>
      <BottomNavigationItem href="/certificate" icon="user-tick" dot dotLabel="life certificate due">
        Certificate
      </BottomNavigationItem>
      <BottomNavigationItem href="/profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
```

### Router links

```tsx
import Link from "next/link";
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

export function RouterNavigation({ path }: { path: string }) {
  return (
    <BottomNavigation className="lg:hidden">
      <BottomNavigationItem asChild icon="home-3" current={path === "/"}>
        <Link href="/">Home</Link>
      </BottomNavigationItem>
      <BottomNavigationItem asChild icon="wallet-money" current={path === "/contributions"}>
        <Link href="/contributions">Contributions</Link>
      </BottomNavigationItem>
      <BottomNavigationItem asChild icon="profile-circle" current={path === "/profile"}>
        <Link href="/profile">Profile</Link>
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
```

### Kinyarwanda

```tsx
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

export function KinyarwandaNavigation() {
  return (
    <BottomNavigation aria-label="Ibikubiyemo" className="lg:hidden">
      <BottomNavigationItem href="/" icon="home-3" current>
        Ahabanza
      </BottomNavigationItem>
      <BottomNavigationItem href="/imisanzu" icon="wallet-money">
        Imisanzu
      </BottomNavigationItem>
      <BottomNavigationItem href="/konti" icon="profile-circle">
        Konti
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
```

## Bad examples, with the fix

### Bold icons at rest

```tsx bad unknown-prop
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

export function AllBold() {
  return (
    <BottomNavigation>
      <BottomNavigationItem href="/" icon="home-3" iconVariant="bold">
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="/claims" icon="document-text" iconVariant="bold">
        Claims
      </BottomNavigationItem>
      <BottomNavigationItem href="/profile" icon="profile-circle" iconVariant="bold">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
```

Fix: leave the icon style to the component; set `current` on the page shown and it turns bold.

### Seven destinations, no labels (review only)

```tsx bad
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

export function TooMany() {
  return (
    <BottomNavigation>
      <BottomNavigationItem href="/" icon="home-3" current>{""}</BottomNavigationItem>
      <BottomNavigationItem href="/a" icon="wallet-money">{""}</BottomNavigationItem>
      <BottomNavigationItem href="/b" icon="document-text">{""}</BottomNavigationItem>
      <BottomNavigationItem href="/c" icon="personalcard">{""}</BottomNavigationItem>
      <BottomNavigationItem href="/d" icon="hospital">{""}</BottomNavigationItem>
      <BottomNavigationItem href="/e" icon="message-question">{""}</BottomNavigationItem>
      <BottomNavigationItem href="/f" icon="profile-circle">{""}</BottomNavigationItem>
    </BottomNavigation>
  );
}
```

Fix: three to five items, each with a one-word label; move the rest into Profile.

### Restyled bar

```tsx bad colour-literal
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

export function Restyled() {
  return (
    <BottomNavigation className="bg-[#3725c7]">
      <BottomNavigationItem href="/" icon="home-3" current>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="/claims" icon="document-text">
        Claims
      </BottomNavigationItem>
      <BottomNavigationItem href="/profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
```

Fix: leave colour to the component.
