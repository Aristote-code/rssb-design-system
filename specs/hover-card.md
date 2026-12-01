# Hover card: rules for agents

A short preview of the person or organisation behind a link, opened while the pointer rests on the link or keyboard focus is on it. Facts (props, values, tokens) are in [hover-card.spec.json](hover-card.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/hover-card.tsx` to `components/ui/hover-card.tsx` unchanged (it needs `@radix-ui/react-popover`, `docs/lib/cn.ts`, the RSSB Avatar, FeaturedIcon and Icon, `tokens.css` and the RSSB preset), then:

```tsx
import { HoverCard, HoverCardContent, HoverCardHeader, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";

export function MemberName() {
  return (
    <HoverCard>
      <HoverCardTrigger>
        <Link href="/members/1199080012345678">Uwase Diane</Link>
      </HoverCardTrigger>
      <HoverCardContent>
        <HoverCardHeader avatar={{ name: "Uwase Diane" }} title="Uwase Diane" description="RSSB 1199 0800 1234 5678" />
      </HoverCardContent>
    </HoverCard>
  );
}
```

## Rules

1. **Never the only path.** The trigger is a Link to the full record, and everything in the card is also on that page. Touch screens have no hover and screen readers do not hear the card.
2. **A preview, not a panel.** A HoverCardHeader and at most three or four HoverCardDetail rows. Nothing to press inside: an action goes on the record's page, a Popover or a Drawer.
3. **One trigger: a Link.** Wrap an RSSB Link (inline in a sentence or a table cell). Never a Button, an icon or plain text.
4. **Leave the timing alone.** openDelay 500 and closeDelay 300 keep a pass across a table from opening cards and let the pointer move onto the card. Keyboard focus opens it the same way; Escape closes it.
5. **Header by who it is.** `avatar` for a person, `organisation` for an employer, bank or facility with a logo, `icon` when there is no picture. A status Badge goes in `badge`.
6. **Never restyle.** `className` on HoverCardContent is for layout only; the card's surface, edge, radius, padding and width come from the component.
7. **`arrow`** on HoverCardContent points the card at its link, as Popover and Tooltip do.

## Good examples

### Member name in a claims table

```tsx
import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";
import { TableCell } from "@/components/ui/table";

export function MemberCell({ name, number, employer }: { name: string; number: string; employer: string }) {
  return (
    <TableCell>
      <HoverCard>
        <HoverCardTrigger>
          <Link href={`/members/${number}`}>{name}</Link>
        </HoverCardTrigger>
        <HoverCardContent>
          <HoverCardHeader avatar={{ name }} title={name} description={`RSSB ${number}`} />
          <HoverCardDetails>
            <HoverCardDetail label="Employer">{employer}</HoverCardDetail>
            <HoverCardDetail label="Scheme">Medical, pension</HoverCardDetail>
          </HoverCardDetails>
        </HoverCardContent>
      </HoverCard>
    </TableCell>
  );
}
```

### Employer with a status

```tsx
import { Badge } from "@/components/ui/badge";
import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";

export function EmployerLink() {
  return (
    <HoverCard>
      <HoverCardTrigger>
        <Link href="/employers/102345678">Nyabugogo Transport Co.</Link>
      </HoverCardTrigger>
      <HoverCardContent>
        <HoverCardHeader
          organisation={{ name: "Nyabugogo Transport Co." }}
          title="Nyabugogo Transport Co."
          description="TIN 109 876 543"
          badge={<Badge variant="error">Suspended</Badge>}
        />
        <HoverCardDetails>
          <HoverCardDetail label="Overdue">3 months</HoverCardDetail>
        </HoverCardDetails>
      </HoverCardContent>
    </HoverCard>
  );
}
```

### Health facility with an icon

```tsx
import { HoverCard, HoverCardContent, HoverCardHeader, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";

export function FacilityLink() {
  return (
    <p className="text-content-regular text-primary">
      Treated at{" "}
      <HoverCard>
        <HoverCardTrigger>
          <Link href="/facilities/HF-0412">Kibagabaga Hospital</Link>
        </HoverCardTrigger>
        <HoverCardContent>
          <HoverCardHeader icon="hospital" title="Kibagabaga Hospital" description="District hospital, Gasabo" />
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}
```

### Opens above, in Kinyarwanda

```tsx
import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";

export function DependantLink() {
  return (
    <HoverCard>
      <HoverCardTrigger>
        <Link href="/dependants/ishimwe-kevin">Ishimwe Kevin</Link>
      </HoverCardTrigger>
      <HoverCardContent side="top" lang="rw">
        <HoverCardHeader avatar={{ name: "Ishimwe Kevin" }} title="Ishimwe Kevin" description="Umuhungu, imyaka 12" />
        <HoverCardDetails>
          <HoverCardDetail label="Arishingiwe kugeza">31 Ukuboza 2026</HoverCardDetail>
        </HoverCardDetails>
      </HoverCardContent>
    </HoverCard>
  );
}
```

## Bad examples, with the fix

### A card restyled

```tsx bad colour-literal
import { HoverCard, HoverCardContent, HoverCardHeader, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";

export function Restyled() {
  return (
    <HoverCard>
      <HoverCardTrigger>
        <Link href="/members/1">Uwase Diane</Link>
      </HoverCardTrigger>
      <HoverCardContent className="bg-[#f4f3ff]">
        <HoverCardHeader title="Uwase Diane" />
      </HoverCardContent>
    </HoverCard>
  );
}
```

Fix: leave the surface to the component.

### A placement prop that does not exist

```tsx bad unknown-prop
import { HoverCard, HoverCardContent, HoverCardHeader, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";

export function Placed() {
  return (
    <HoverCard>
      <HoverCardTrigger>
        <Link href="/members/1">Uwase Diane</Link>
      </HoverCardTrigger>
      <HoverCardContent placement="top">
        <HoverCardHeader title="Uwase Diane" />
      </HoverCardContent>
    </HoverCard>
  );
}
```

Fix: `side="top"`.

### Approve and reject inside the card (review only)

A hover card on a claim number with Approve and Reject Buttons inside. Fix: the card cannot be reached by touch or a screen reader, and it closes when the pointer leaves; put the actions on the claim's page or in a Drawer opened from the row.
