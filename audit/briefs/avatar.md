# Avatar and User chip: component brief

Wave C2 (display). Two components:

- `Avatar`: a round picture of a person (photo, initials, or a generic icon). File `docs/registry/ui/avatar.tsx`.
- `UserChip`: the signed-in person's name, role and avatar in a pill, used as the trigger of the account menu (Figma `Full_length_Avatar`). File `docs/registry/ui/user-chip.tsx`.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `946:3543` Base Avatar (22 variants) | AVATARS `20:21`, canonical | **Wins for Avatar.** Sizes, three content types, round shape. Not published: the set is in an error state because of a duplicate variant (recheck C2, A1). |
| `946:3588` Full_length_Avatar (2 variants) | AVATARS `20:21`, canonical, published | **Wins for UserChip.** Pill, avatar + name + role + chevron. |
| `1402:2355` Frame 7243 | AVATARS | Documentation frame; no extra values. |
| `423:14613` Base Avatar, `423:14658` Full_length_Avatar | DRAFT - DANIEL `68:324` | Drafts. The canonical UserChip nests `423:14642` from this draft (recheck C8, F5). Not a source of values. |
| `297:20169` Nav Item | DRAFT - SANDRA `19:16` | A menu row with a 24px avatar, a 6px orange "action" dot (`Base Action Indicator`) and name + email. Source for the status-dot question only (open question 3). |
| `946:3578`, `946:3580` | inside `946:3543` | The duplicate `Type=Images, Size=Medium`; `946:3580` renders as two stacked photos, i.e. an avatar group (open question 2). |

## 2. Anatomy

```
<Avatar>            span, round, fixed square
  ├─ image          <img> (alt) when src loads
  ├─ initials       1–2 letters, when no image or the image fails
  └─ icon           <Icon name="user"> when there is no name either

<UserChip>          button (menu trigger), pill
  ├─ avatar         <Avatar size="md|2xl">
  ├─ text           name (line 1) + role (line 2)
  └─ chevron        <Icon name="chevron-down"> decorative
```

Fallback order is fixed in code: image → initials (from `name`) → icon. The `Type` property disappears: the content decides.

## 3. Props / variants

**Avatar**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"2xs" \| "xs" \| "sm" \| "md" \| "lg" \| "xl" \| "2xl"` | `"md"` | 16 / 24 / 32 / 40 / 48 / 56 / 64. Figma Tiny → `2xs`, Extra Small → `xs`, Small → `sm`, Medium → `md`, Large → `lg`, Extra Large → `xl`, Huge → `2xl`. |
| `src` | `string` | none | Photo URL. |
| `name` | `string` | none | Full name. Used for the `alt` text and the initials. |
| `alt` | `string` | `name` | Override only when the name is shown next to the avatar (then `alt=""`). |
| `decorative` | `boolean` | `false` | `true` when the name is printed beside it (lists, UserChip): hides it from screen readers. |

**UserChip**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"md" \| "lg"` | `"md"` | Figma Medium → `md` (avatar `md`), Large - Default → `lg` (avatar `2xl`). `md` is the default for app headers. |
| `name` | `string` | required | Person's name. |
| `role` | `string` | none | Second line ("Employer administrator"). |
| `src` | `string` | none | Passed to Avatar. |
| `showChevron` | `boolean` | `true` | Figma `Show arrow`. Off when the chip is not a menu trigger. |
| `asChild`, `onClick`, `aria-*` | | | As Button. The chip is the trigger of a menu (Menu is not in the system yet). |

Figma's `Show Avatar` boolean is dropped: a UserChip always has an avatar (it falls back to initials).

## 4. Sizes and spacing

**Avatar**

| Size | Box | Initials style | Fallback icon | Figma |
|---|---|---|---|---|
| `2xs` | `MISSING: avatar-16` | none (image or empty fill only) | none | initials 8/18: unreadable (A3) |
| `xs` | `MISSING: avatar-24` | `label-xs` | `icon-16` | 12/16 |
| `sm` | `MISSING: avatar-32` | `caption-bold` | `icon-16` | 14/24 |
| `md` | `MISSING: avatar-40` | `content-bold` | `icon-20` | 16/22 |
| `lg` | `MISSING: avatar-48` | `content-bold` | `icon-24` | 16/26 |
| `xl` | `MISSING: avatar-56` | `feature-bold` | `icon-24` | 20/32 (no 20px style) |
| `2xl` | `MISSING: avatar-64` | `feature-bold` | `icon-24` | 24/36 |

- Shape `radius-full`. Padding `space-0`; content centred (Figma Extra Small has padding 14/17 inside a 24 box, A4).
- The avatar box values equal `space-16`…`space-64` except 56, but spacing tokens are not sizes; the README proposes `avatar-*` size tokens, like `icon-16/20/24`.
- Fallback icon: `user` from the Iconsax set instead of Figma's 3D `Avatar Illustration` (a nested remote instance with a 0.4px stroke, A2, A7), which also fixes the uneven 53–61% glyph ratio.

**UserChip**

| Part | `md` | `lg` | Figma Medium / Large |
|---|---|---|---|
| Padding | `space-8` | `space-12` | 10/10, 10/13 (F3) |
| Avatar to text | `space-12` | `space-16` | 16 / 24 |
| Text to chevron | `space-12` | `space-16` | 16 / 24 |
| Name | `content-bold` | `feature-bold` | 20/24 % and 24/28.8 % (F2) |
| Role | `caption-regular` | `content-regular` | 12/14.4 %, 16/19.2 % |
| Name to role | `space-0` | `space-0` | 0 / 1 |
| Chevron | `icon-20` | `icon-24` | 38x38 frame, 11x5.6 visible (F4) |
| Radius | `radius-full` | `radius-full` | 999 (`Radius/Round`) |
| Height (result) | 56 | 88 | 60 / 84 |

Name and role truncate with an ellipsis at the chip's max width (set by the layout), and the full text is in the menu; a long Kinyarwanda title must not push the chevron out.

## 5. States

| State | Avatar | UserChip | In Figma |
|---|---|---|---|
| Default | yes | yes | yes |
| Image loading | fill shown, then image | same | no (added) |
| Image error | initials, then icon | same | no (added) |
| Hover | n/a | yes | no (added) |
| Focus-visible | n/a | yes | no (added) |
| Pressed / menu open | n/a | `aria-expanded="true"`, same as hover | no (added) |
| Disabled | n/a | not supported | no |

## 6. Colour per state

| Part | Token | Light | Dark | Figma |
|---|---|---|---|---|
| Avatar fill (initials, icon, loading) | `MISSING: bg-avatar` (light {neutral-200}, dark {neutral-600}) | | | `Neutrals200` (`946:3544`) |
| Initials | `text-secondary` | 6.80:1 on neutral-200 | 5.56:1 on neutral-600 | `Neutrals500` 4.06:1 on N200, **fails** for 12–16px |
| Fallback icon | `icon-default` | 5.03:1 on white surround; on the fill it is decorative | | illustration |
| UserChip fill | `bg-muted` | | | `Neutrals100` (same value) |
| UserChip hover / open fill | `bg-muted-hover` (usage-note change, README §6.3) | | | none |
| Name | `text-primary` | 16.51:1 on `bg-muted` | 11.97:1 | `Base Black` |
| Role | `text-secondary` | 7.65:1 | 8.31:1 | `Neutrals400` **2.61:1, fails** (8.1 #21) |
| Chevron | `icon-default` | on `bg-muted`: 4.56:1 | 4.81:1 | `Neutrals400` **2.37:1, fails** (8.1 #52) |
| Focus ring | `border-focus`, `focus-ring-width`, `focus-ring-offset` | | | none |

Why a new `bg-avatar`: the avatar sits inside the UserChip whose fill is `bg-muted`, so an initials avatar on `bg-muted` would vanish; Figma uses one step darker (neutral-200), which has no semantic token that is not a Button or border token.

## 7. Behaviour and accessibility

- **Avatar** is an image: `<img alt={name}>`; with initials or icon, the root is `role="img"` with `aria-label={name}`. When the name is printed next to it (`decorative`), `alt=""` / `aria-hidden` so the name is not read twice.
- Initials: first letter of the first two words of `name`, upper case, using the locale (`toLocaleUpperCase(lang)`). "Uwimana Marie Claire" → "UM".
- **UserChip** follows the WAI-ARIA APG **menu button** pattern: `<button aria-haspopup="menu" aria-expanded aria-controls>`; Enter, Space and Down Arrow open the menu and move focus to the first item; Escape closes and returns focus to the chip. The accessible name is the visible name ("Mukamana Alice, account menu" via `aria-label` only if the role text would make it too long). The Menu itself is a separate component (gap).
- Responsive: below the small breakpoint (`MISSING: breakpoint-sm`, README) the UserChip shows the avatar only (text hidden visually, kept as the button's accessible name), chevron kept.
- Motion: hover colour uses `duration-fast` + `ease-standard`, off under reduced motion.

## 8. Content

- Names exactly as the member registered them (no truncating to first name); order as stored (Rwandan names are often family name first).
- Role: the person's role in this product, sentence case: "Employer administrator", "Health facility officer", "Member".
- Alt text is the name only, never "Profile picture of…".

Examples:
- Header: `<UserChip name="Niyonshuti Kagaba Etienne" role="Employer administrator" />`.
- Members table: `<Avatar size="xs" name="Mutamuliza Claudine" decorative />` beside the name.
- Dependant card: `<Avatar size="lg" name="Uwase Diane" src={photo} />`.

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Duplicate variant `946:3578` / `946:3580` | set error, unpublished | one Medium; group handled separately | recheck C2, A1, §8 #33 |
| Three constructions (FIXED, HUG + gap 10, ELLIPSE) | | one round box, image fills it | A6 |
| Illustration ratio 53–61%, Huge = XL glyph | | `icon-*` per size | A2 |
| Initials sizes and line heights (8/18, 16/22 vs 16/26 …) | | text styles per size | A3, A5 |
| Extra Small padding 14/17 in 24 box | | padding `space-0` | A4 |
| Radius: remote `rounded-full` (Avatar), `Radius/Round` 999 (chip) | | `radius-full` | recheck C5, §8 #14 |
| Initials Neutrals500 on Neutrals200 | 4.06:1 | `text-secondary` | §8 #35 |
| Role Neutrals400 | 2.61:1 | `text-secondary` | 8.1 #21 |
| Chevron: 38px `arrow-square-down` with hidden square, Neutrals400 | 2.37:1 | `chevron-down` `icon-20`/`icon-24`, `icon-default` | F4, 8.1 #52, §8 #39 |
| Name block on half pixels, % line heights | | px text styles | F1, F2, X3 |
| Padding 13, gaps 24/16 | | `space-8`/`space-12`, `space-12`/`space-16` | F3, §8 #11 |
| Chip nests Daniel's avatar `423:14642` | | uses `Avatar` | F5, C8 |
| No hover/focus on the chip | | added | §8 #19 |
| Tiny initials | 8px | image only | below any readable size |

## 10. Open questions

1. **Seven sizes or fewer?** Figma has 7. Default: keep all 7 (`2xs`–`2xl`) so the tokens map one to one. Many systems ship 5; if trimmed, drop `xl` (56) and `2xs` (16).
2. **Avatar group.** `946:3580` shows overlapping photos. Build an `AvatarGroup` (overlap `space-8`, ring `bg-surface`, "+3" counter) now or when a screen needs it? Default: later.
3. **Status dot.** Sandra's `297:20169` has a 6px orange dot and the file binds `Success500` 215 times for "online" dots. A dot alone is colour-only status; if wanted, it needs a label (tooltip + `aria-label`) and a token (`MISSING: status-dot` size, plus a dot colour that meets 3:1: success-500 is 1.6:1 on white). Default: no dot.

## 11. Renders

- `../shots-2/946-3543@2x.png` Base Avatar.
- `../shots-2/946-3588@2x.png` Full_length_Avatar.
- `shots/297-20169@2x.png` Sandra's Nav Item (avatar with action dot).
