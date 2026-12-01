# Member summary: rules for agents

The top of a member's home, the page's one gradient surface: the person's avatar and name, their status in words with its dot, and up to four facts as label over value. Facts (props, values, tokens) are in [member-summary.spec.json](member-summary.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/member-summary.tsx` to `components/ui/member-summary.tsx` unchanged (it needs the Avatar, the Badge, the Button, the Icon files and `lib/cn.ts`), then:

```tsx
import { MemberSummary } from "@/components/ui/member-summary";

export function HomeTop() {
  return (
    <MemberSummary
      name="Julie Ineza"
      status={{ label: "Medical cover active", tone: "success" }}
      facts={[
        { label: "RSSB number", value: "10467015E", copyable: true },
        { label: "National ID", value: "1 1985 8 0023450 0 22", copyValue: "1198580023450022", copyable: true, sensitive: true },
        { label: "Phone", value: "+250 788 123 456", copyValue: "+250788123456", copyable: true, sensitive: true },
        { label: "Date of birth", value: "27 Mar 1985" },
      ]}
    />
  );
}
```

## Rules

1. **For a member's home, once, at the top.** It says who the system thinks the person is and whether they are covered: the first thing a member needs. Member products only. Staff looking at a member's record use the [PageHeader](page-header.md) record form; a staff work page's hero is the [StatCard](stat-card.md) banner.
2. **It is the page's one gradient surface.** A `bg-gradient-brand` block (the brand gradient of the RSSB member portal) with no edge, `radius-xl` and the hard indigo underline the promo card has (`shadow-brand-underline`), every word on it `text-on-primary`; nothing else in the content panel carries a gradient (no hero banner, no promo banner beside it; the side menu's one promo card is the only other gradient on the screen: [Gradients](../docs/app/foundations/gradients/page.tsx), `global/two-gradients`). Its Show and Copy buttons are quiet `on-brand-ghost` Buttons (no fill at rest, a white label and icon, a white veil on hover and press, the white focus ring), 8 after the value at every width, each staying beside its value while there is room; the status is a solid Badge, which reads as a badge on indigo.
3. **The status in words, with its dot.** `status` is `{ label, tone }`, the same as the [UserChip](user-chip.md)'s: `success` when covered or eligible, `warning` for something that ends or needs action soon, `neutral` for a plain fact ("Voluntary saver"). The words carry it; the dot backs them up. What to do about a warning goes in a card under the summary, not in it.
4. **Up to four facts,** label over value, in the order people ask for them: RSSB number, national ID, phone, date of birth. Labels are the words of the matching form field. More than four are left out: put the rest on the profile page.
5. **A fact's copyable on a number the person types somewhere else** (the RSSB number, the national ID, the phone); never on a date or a name. Give it a copyValue when the shown value has spaces the other system does not take.
6. **A fact's sensitive on the national ID and the phone.** The value shows as `•••• 0022` (its last four characters) until the person presses Show, and is read as "Hidden, ends in 0022"; Hide masks it again. Copy copies the whole value even while it is masked, so a person can paste it without showing it on screen. The mask is for people looking over a shoulder, not a security control: the full value is in the page.
7. **On a phone the facts stack two by two;** from 1024 they sit four in a row. Never fix the width of a value: a long one wraps.
8. **Words come from the translation files:** the name, the status, the labels and the values are your strings; Show, Hide, the masked value's words and the Copy words come from `text`. Set `lang` on the content.
9. **Never restyle.** `className` is for layout only (margin, width); the fill, the radius, the type and the avatar size come from the component. `nameAs="h3"` only inside a section that has its own h2.

## Good examples

### The top of a member's home

```tsx
import { MemberSummary } from "@/components/ui/member-summary";

export function JulieIneza() {
  return (
    <MemberSummary
      name="Julie Ineza"
      status={{ label: "Medical cover active", tone: "success" }}
      facts={[
        { label: "RSSB number", value: "10467015E", copyable: true },
        { label: "National ID", value: "1 1985 8 0023450 0 22", copyValue: "1198580023450022", copyable: true, sensitive: true },
        { label: "Phone", value: "+250 788 123 456", copyValue: "+250788123456", copyable: true, sensitive: true },
        { label: "Date of birth", value: "27 Mar 1985" },
      ]}
    />
  );
}
```

### Cover ending soon

```tsx
import { MemberSummary } from "@/components/ui/member-summary";

export function CoverEnding() {
  return (
    <MemberSummary
      name="Habimana Eric"
      status={{ label: "Cover ends 30 Dec 2026", tone: "warning" }}
      facts={[
        { label: "RSSB number", value: "10512288K", copyable: true },
        { label: "Phone", value: "+250 722 400 118", copyValue: "+250722400118", copyable: true, sensitive: true },
      ]}
    />
  );
}
```

### A voluntary saver with two facts

```tsx
import { MemberSummary } from "@/components/ui/member-summary";

export function VoluntarySaver() {
  return (
    <MemberSummary
      name="Kayitesi Immaculée"
      status={{ label: "Voluntary saver", tone: "neutral" }}
      facts={[
        { label: "Ejo Heza number", value: "EH-0045821", copyable: true },
        { label: "Phone", value: "+250 783 900 214", copyValue: "+250783900214", copyable: true, sensitive: true },
      ]}
    />
  );
}
```

### With the member's photo, then the thing to do now

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { MemberSummary } from "@/components/ui/member-summary";

export function HomeWithTask({ photo }: { photo: string }) {
  return (
    <div className="flex flex-col gap-24">
      <MemberSummary
        name="Julie Ineza"
        src={photo}
        status={{ label: "Medical cover active", tone: "success" }}
        facts={[
          { label: "RSSB number", value: "10467015E", copyable: true },
          { label: "Date of birth", value: "27 Mar 1985" },
        ]}
      />
      <Card>
        <CardHeader>
          <CardTitle as="h2">Your maternity leave claim needs a document</CardTitle>
          <CardDescription>Add your child&apos;s birth certificate so we can pay your leave.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild>
            <a href="/claims/0142">Add document</a>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
```

## Bad examples, with the fix

### A hand-built banner

The linter cannot catch a banner built from a flat fill; review does. It drops the status's dot, shows the national ID unmasked and has no Copy.

```tsx bad
export function MemberBanner() {
  return (
    <div className="flex items-center gap-16 rounded-xl bg-primary p-24 text-on-primary">
      <span className="text-feature-bold">Julie Ineza</span>
      <span className="text-caption-regular">Employed · 10467015E · 1 1985 8 0023450 0 22</span>
    </div>
  );
}
```

Fix: the MemberSummary, the page's one gradient surface, with the status in words and its dot and the national ID masked.

```tsx
import { MemberSummary } from "@/components/ui/member-summary";

export function MemberBanner() {
  return (
    <MemberSummary
      name="Julie Ineza"
      status={{ label: "Employed", tone: "neutral" }}
      facts={[
        { label: "RSSB number", value: "10467015E", copyable: true },
        { label: "National ID", value: "1 1985 8 0023450 0 22", copyValue: "1198580023450022", copyable: true, sensitive: true },
      ]}
    />
  );
}
```

### A prop the component does not have

```tsx bad unknown-prop
import { MemberSummary } from "@/components/ui/member-summary";

export function HomeTop() {
  return <MemberSummary name="Julie Ineza" variant="gradient" facts={[{ label: "RSSB number", value: "10467015E" }]} />;
}
```

Fix: one look; the brand gradient is the component's own fill.

```tsx
import { MemberSummary } from "@/components/ui/member-summary";

export function HomeTop() {
  return <MemberSummary name="Julie Ineza" facts={[{ label: "RSSB number", value: "10467015E", copyable: true }]} />;
}
```
