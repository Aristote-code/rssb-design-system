# Avatar and UserChip: UX benchmark

Wave C2. Brief: `audit/briefs/avatar.md` (canonical `946:3543` Base Avatar, `946:3588` Full_length_Avatar); shared rules: `audit/briefs/README-display-overlay.md` (§5.5, §6, §7 Q4–Q5).

Method: Mobbin standard search only; every screen below was opened with `mobbin_get_screen_detail`; nothing was saved to the Mobbin account. Pixel sizes are estimates.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Dropbox, web (account menu open) | [screen](https://mobbin.com/screens/040ccd21-a6cb-4f5f-a6dd-9bc7eb26a077) | Header trigger is the **avatar only** (initials "JS", ~32). The open menu starts with avatar + full name + email, then Settings, Sign out. |
| 2 | Coinbase, web (account menu open) | [screen](https://mobbin.com/screens/0903590a-e2ef-4479-af21-bd5cb3bc3351) | Avatar-only header trigger with a **generic person icon** fallback (no photo); menu shows a large avatar, name, email, "Manage your profile", "Sign Out". The organisation on the page is a **square** "J" tile: people round, organisations square. |
| 3 | Contra, web (sidebar) | [screen](https://mobbin.com/screens/2925f100-f4f1-4db5-b951-928ac1816a3c) | Account chip at the top of the sidebar: photo + workspace name + person name + chevron, in a bordered **rounded rectangle** (~8 radius), full sidebar width. |
| 4 | WeTransfer, web (documents) | [screen](https://mobbin.com/screens/ca81503e-bccd-4e5e-abf4-b74d5a9b8937) | Top-right account chip: workspace name + plan line + a **square** logo avatar, white rounded rectangle. |
| 5 | Google Pay, iOS (transactions) | [screen](https://mobbin.com/screens/44f3f659-9bb2-4604-9143-2e31e29016fa) | 40-px round avatars in a list: one-letter initials on varied dark fills, a person-icon fallback, photos; one size throughout the list. |
| 6 | Neo Financial, iOS (pending payments) | [screen](https://mobbin.com/screens/376e0315-cc5e-466e-b7e0-0b4083da6f80) | Person: round avatar, two-letter initials "JB", white on orange. |
| 7 | Neo Financial, iOS (select a payee) | [screen](https://mobbin.com/screens/f66b0eb0-391f-4873-8e2f-b00933ae6330) | Organisation payee ("University of Alberta Donations"): **rounded-square** tile with initial "U". Same app, different shape for an organisation. |
| 8 | Mercury, web (transactions) | [screen](https://mobbin.com/screens/092df116-f17c-4ffe-89b6-4e2026e58168) | Counterparty initials "OF" in a small light-grey circle beside the name; logos when known. |
| 9 | Shopify, web (Bill Pay) | [screen](https://mobbin.com/screens/66edc694-d169-4c8d-9c07-dd660afc708d) | Header account control: square-ish initials "AM" + name "AS Mobbin", no chevron. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GitHub Primer Avatar | https://primer.style/product/components/avatar/ | Sizes 16 → 32 in steps of 4, then 40, 48, 64 (largest); "Circle Avatars represent individual people"; "Square Avatars represent non-human entities, such as … teams, or organizations"; alt text "when the avatar is used without a name next to it". |
| Atlassian Avatar | https://atlassian.design/components/avatar/usage | "Use circle avatars to represent a person"; squares for projects, spaces; default image when none uploaded; leave `name` empty when decorative; no tooltip on non-interactive avatars ("won't work for keyboard users and screen readers"); presence/status indicators exist for collaboration products. |
| WAI-ARIA APG Menu Button | https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ | Trigger `button` with `aria-haspopup="menu"`, `aria-expanded`, optional `aria-controls`; Enter/Space and Down Arrow open and focus the first item; Up Arrow opens on the last item. |
| IBM Carbon Status indicators | https://carbondesignsystem.com/patterns/status-indicator-pattern/ | A shape + colour indicator needs a text label; colour alone is insufficient (applies to an avatar status dot). |

## 2. Pattern comparison

| Choice | Dropbox | Coinbase | Contra | WeTransfer | Google Pay | Neo | Primer | Atlassian | Figma |
|---|---|---|---|---|---|---|---|---|---|
| Header trigger | avatar only | avatar only | chip (sidebar) | chip (top right) | — | — | — | — | chip with name + role + chevron |
| Chip shape | — | — | rounded rect | rounded rect | — | — | — | — | **pill** |
| Who is shown in menu header | avatar, name, email | avatar, name, email | — | — | — | — | — | — | — |
| Person shape | circle | circle | circle | — | circle | circle | circle | circle | circle |
| Organisation shape | — | **square** | — | **square** | — | **rounded square** | **square** | **square** | none |
| No-photo fallback | 2 initials | person icon | — | logo | 1 initial / person icon | 2 initials / 1 initial | — | default image | initials → 3D illustration |
| Fallback fill | dark neutral | grey | — | — | varied colours | orange | — | — | Neutrals200 |
| List avatar size | — | — | — | — | 40 | 40 | 16–64 | — | 7 sizes 16–64 |
| Status dot | no | no | no | no | no | no | — | presence (collab) | orange dot (Sandra), Success500 dots |

## 3. Recommendation

**Avatar**
1. **Shape encodes kind: circle for a person, rounded square for an organisation** (Primer, Atlassian, Coinbase, Neo, WeTransfer). RSSB serves members *and* employers and health facilities; employer lists, payees and the employer portal header need the organisation form. Add `kind: "person" | "organisation"`; organisation radius `radius-md` at ≥ 32, `radius-sm` at 16/24.
2. **Fallback order image → initials → icon**, icon by kind: `user` for a person, `building` for an organisation. Two initials (Dropbox, Neo "JB"; one at size 24, §6) from the first letters of the first two words, as stored (Rwandan names often start with the family name).
3. **One neutral fallback fill** (`bg-avatar`), not per-name colours. Varied fills (Google Pay, Neo) help tell people apart in chat-like lists, but RSSB lists are records, not conversations; per-name colours would need a palette of tokens in two themes with no status meaning, and colours on a government product invite readings ("red = problem"). Keep RSSB's neutral look.
4. **One size per list**; 40 for list rows with two lines (Google Pay, Neo), 24 beside one line of table text.
5. **No status dot** (none in the finance/government sample; Carbon: a dot alone is colour-only status).

**UserChip (account menu trigger)**
6. **Keep the chip with name + role on wide screens, avatar only below `breakpoint-sm`.** Best-in-class consumer apps use an avatar-only trigger (Dropbox, Coinbase), but work tools where the person acts *for an organisation* show the context in the trigger (Contra workspace + person, WeTransfer workspace + plan). RSSB employer administrators and officers switch context, so the role line earns its place.
7. **The open menu repeats the identity in full** (Dropbox, Coinbase): avatar, full name, role and organisation, then items. The chip may truncate; the menu never does.
8. **One size, at control height.** Figma's Large (88 tall, 64 avatar, 24 px name) is bigger than any header control in the sample. Use one size: avatar 40, name `caption-bold`, role `caption-regular`, height 48 (= `button-lg-height`, DESIGN size parity).
9. **Menu Button pattern** (APG): `aria-haspopup="menu"`, `aria-expanded`, Enter/Space/Down Arrow open.

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Seven sizes 16–64 incl. 56 | `946:3543` | Primer: 16–32 by 4, then 40, 48, 64; no 56 | **Change**: six sizes 16 / 24 / 32 / 40 / 48 / 64 (`2xs`, `xs`, `sm`, `md`, `lg`, `xl`); drop 56. Figma Extra Large (56) → `lg` 48 or `xl` 64 by layout; Huge → `xl` |
| Round only | `946:3543` | circle = person, square = organisation (Primer, Atlassian, Coinbase, Neo, WeTransfer) | **Change**: add `kind="organisation"` (rounded square) |
| Type property Images / Initials / Illustration | `946:3543` | content decides; fallback chain | **Keep brief** (image → initials → icon) |
| 3D "Avatar Illustration" fallback | nested remote instance | person icon (Coinbase, Google Pay) / default image (Atlassian) | **Change** (brief): Iconsax `user`; `building` for organisations |
| Initials Neutrals500 on Neutrals200 (4.06:1) | `946:3544` | readable initials | **Change** (brief): `text-secondary` on `MISSING: bg-avatar` (6.80:1 / 5.56:1) |
| Tiny 16 with 8-px initials | `946:3543` Tiny | image only at 16 (Primer allows 16) | **Keep brief**: 16 shows a photo or an empty fill, never letters |
| Single neutral fallback fill | Neutrals200 | varied (consumer) or neutral | **Keep** neutral (§3 point 3) |
| Status / action dot | Sandra `297:20169`; Success500 dots | colour alone insufficient (Carbon); none in sample | **Drop** (no dot) |
| UserChip pill, avatar + name + role + chevron | `946:3588` | chip in work tools (Contra, WeTransfer), avatar-only in consumer apps | **Keep** pill shape (RSSB look) and content; avatar only below `breakpoint-sm` |
| UserChip sizes Medium / Large (60 / 84) | `946:3588` | header controls ~32–48 | **Change**: one size, 48 tall: padding `space-4` (left, top, bottom) and `space-12` (right), avatar `md` 40, avatar→text `space-8`, text→chevron `space-8`, name `caption-bold`, role `caption-regular`. Drop `lg` |
| Name 20 / 24 px, role 12 / 16 px with % line heights | `946:3588` (F2) | text styles | **Change** as above |
| Chevron 38-px `arrow-square-down`, Neutrals400 | F4 | small chevron | **Change** (brief): `chevron-down` `icon-20`, `icon-default` |
| No hover / focus / expanded states | `946:3588` | menu button states (APG) | **Change** (brief): hover `bg-muted-hover`, focus ring, `aria-expanded` |
| `Show Avatar` boolean | `946:3588` | always an avatar | **Keep brief** (dropped) |
| Avatar group (stacked photos) | `946:3580` | — (not in sample) | **Later** (see §5) |

## 5. Open questions answered

- **README §7 Q4 / brief Q1: keep all seven sizes?** **No: six.** Drop 56; it is off Primer's scale and no surveyed list or header uses it. Decided.
- **README §7 Q5a / brief Q2: AvatarGroup now or later?** **Later**, when a screen needs it. None of the finance, banking or government screens surveyed shows overlapping avatars; they belong to collaboration tools.
- **README §7 Q5b / brief Q3: status dot?** **No dot.** Presence is a collaboration-product feature (Atlassian); the RSSB use cases (an "action needed" dot) are statuses and belong in a Badge with words. The `MISSING: status-dot` token is not needed by Avatar.

### Escalation

- **DE1. Member photos.** Whether RSSB products show members' photos at all (source, consent, privacy for pensioners and dependants) is a business and data-protection call, not a UX one. The default here works without photos (initials, then icon); the `src` path is ready if RSSB approves a photo source.

## 6. Token and spec implications

- Size tokens: `MISSING: avatar-16`, `avatar-24`, `avatar-32`, `avatar-40`, `avatar-48`, `avatar-64` (six, not seven); drop `avatar-56`.
- `MISSING: bg-avatar` (light neutral-200, dark neutral-600) stays.
- `bg-muted-hover` usage-note extension (README §6.3) stays for the chip hover.
- No status-dot token for Avatar.
- Organisation radius reuses `radius-md` / `radius-sm`; no new token.
- Spec: Avatar `size` `2xs | xs | sm | md | lg | xl` (default `md`), `kind` `person | organisation` (default `person`), `src`, `name`, `decorative`. UserChip: no `size` prop; `name`, `role`, `organisation` (optional third piece of context shown in the menu header, not the chip), `src`, `showChevron` (default `true`); below `breakpoint-sm` renders avatar + chevron with the name as the accessible name.
- Initials per size (replaces the brief's table): `2xs` 16 none; `xs` 24 **one** initial in `caption-bold` (two 14-px letters do not fit a 24 circle; `label-xs` 10 px is below a readable size for this audience; Google Pay shows one letter); `sm` 32 two initials `caption-bold`; `md` 40 and `lg` 48 `content-bold`; `xl` 64 `feature-bold`. Fallback icon: `icon-16` at 24 and 32, `icon-20` at 40, `icon-24` at 48 and 64.
