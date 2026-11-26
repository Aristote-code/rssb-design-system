# Accordion: component brief

Wave C3 (navigation). A stack of headed sections that the member opens one at a time (FAQs, benefit details, the parts of a long claim). Code names `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`; file `docs/registry/ui/accordion.tsx`, built on Radix Accordion.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `2220:625` Accordion (Property 1 = Default `2220:624`, Expanded `2220:623`) | DRAFT - ERIC `1343:16048` | **Only source.** No canonical accordion page exists. Collapsed: white row, 72 tall, title 16/20.83 500, 32px indigo circle with a plus. Expanded: indigo 6% tint, title 600, 32px light-indigo circle with a minus, content in an inner white panel. Every value is hard-coded (audit §6.4, §8 #22). |
| `2220:796` solar:layers-minimalistic-broken, `2220:940` solar:close-circle-bold-duotone | DRAFT - ERIC | Solar icons on the same page (not used by the Accordion, but the Accordion's `solar:add-bold` / `solar:minus-bold` come from the same family). |

## 2. Anatomy

```
<Accordion type="single|multiple">
  <AccordionItem value>                 bordered box
    <h3>
      <AccordionTrigger>                button, full width
        ├─ title
        └─ indicator                    add / minus icon in a round holder
    </h3>
    <AccordionContent>                  region, hidden when closed
      └─ body
```

## 3. Props / variants

| Prop | On | Type | Default | Notes |
|---|---|---|---|---|
| `type` | `Accordion` | `"single" \| "multiple"` | `"single"` | Single: opening one closes the other (Eric's draft shows one open). |
| `collapsible` | `Accordion` | `boolean` | `true` | With `single`, the open item can be closed again. |
| `defaultValue` / `value` / `onValueChange` | `Accordion` | | | As Radix. |
| `headingLevel` | `AccordionItem` | `2 \| 3 \| 4` | `3` | The heading wrapping the trigger, by document outline. |
| `disabled` | `AccordionItem` | `boolean` | `false` | Rare; prefer hiding. |

Figma `Property 1` (Default / Expanded) becomes the open state, not a variant.

## 4. Sizes and spacing

| Part | Token | Figma |
|---|---|---|
| Item radius | `radius-lg` | 20 / 20 / 10 / 10 (asymmetric) |
| Item edge | `border-width` | 1, radial gradient stroke |
| Gap between items | `space-8` | 24 (set spacing in the documentation frame) |
| Trigger padding | `space-16` top/bottom, `space-24` left, `space-16` right | 8 / 16 / 8 / 24 with a fixed 72 height |
| Trigger min height | `space-64` result (16 + 32 holder + 16) | 72 |
| Title to indicator gap | `space-16` | 8 / 480 (fixed gap) |
| Indicator holder | `MISSING: accordion-indicator` = 32, `radius-full` | 32, radius 32 |
| Indicator icon | `icon-20` (`add`, `minus`) | 20 Solar icon (14.6 ink) |
| Content padding | `space-24` left/right, `space-16` bottom (top `space-0`, it follows the trigger) | inner panel 16 / 20 inside an 8px outer padding |
| Title style | `content-accent` (both states) | 16/20.83 500 closed, 600 open |
| Body style | `content-regular` | 16/24 % |

The inner white panel inside the tinted expanded item (Eric's `2220:696`) is dropped: one surface per item, so the body text sits on `bg-surface` with the tint only on the trigger row.

## 5. States

| State | Figma | Brief |
|---|---|---|
| Closed | yes (Default) | yes |
| Open | yes (Expanded) | yes |
| Hover (trigger) | no | added |
| Focus-visible (trigger) | no | added |
| Disabled | no | added (rare) |

## 6. Colour per state

| Part | Closed | Hover | Open | Dark | Figma |
|---|---|---|---|---|---|
| Item fill | `bg-surface` | `bg-surface` | `bg-surface` | neutral-800 | white / indigo 6% |
| Trigger row fill | `bg-surface` | `bg-subtle` | `bg-primary-subtle` | neutral-800 / primary-900 | white / indigo 6% |
| Item edge | `border-default` | `border-default` | `border-default` | | radial gradient |
| Title | `text-primary` | `text-primary` | `text-primary` (15.21:1 light, 17.57:1 dark on `bg-primary-subtle`) | | `#000000` |
| Indicator holder | `bg-primary` | `bg-primary` | `bg-muted` (a `bg-primary-subtle` holder would vanish on the `bg-primary-subtle` row) | | `#3725C7` / indigo 20% |
| Indicator icon | `text-on-primary` (9.33:1) | `text-on-primary` | `icon-strong` (11.42:1 on `bg-muted`) | | white / indigo |
| Body | | | `text-secondary` on `bg-surface` | | `#000000` |
| Focus ring | `border-focus` on the trigger | | | | none |
| Disabled title | `text-disabled` | | | | none |

`bg-primary-hover` is a Button fill token (DESIGN Colour, Button state tokens); using it on the indicator would rebuild a Button. So the indicator holder keeps `bg-primary` on hover and the row tint (`bg-subtle`) carries the hover (open question 1 covers the indicator style as a whole).

## 7. Behaviour and accessibility

WAI-ARIA APG **Accordion** pattern.

- Each trigger is a `<button>` inside a heading element (`h3` by default), with `aria-expanded` and `aria-controls` → the content panel (`role="region"`, `aria-labelledby` → the trigger). Radix sets these.
- The indicator is decorative (`aria-hidden`); state is read from `aria-expanded`.
- Keyboard: Enter / Space toggle the focused item; Tab moves through triggers and into open content; optional Down / Up Arrow move between triggers, Home / End to first / last (Radix supports them).
- Hidden content is removed from the tab order and the accessibility tree (`hidden`), but stays findable with browser find-in-page (`hidden="until-found"` where supported).
- Do not put the only copy of required information in a closed item (for example eligibility conditions needed to submit a claim).
- Motion: height and indicator transition over `duration-fast` with `ease-standard`; off under reduced motion.
- Responsive: full width; titles wrap (Kinyarwanda); indicator stays top-aligned to the first line.

## 8. Content

- Title: a question or a plain topic, sentence case, no full stop: "Who can I add as a dependant?", "How is my pension calculated?".
- Body: short paragraphs or lists; links to the action, not a Button per item.
- Do not hide the main task in an accordion.

Examples:
- FAQ on the Medical insurance page: "Which hospitals accept my card?" / "Any RSSB-accredited facility. Search the list of facilities."
- Claim review: items "Patient details", "Treatment", "Attachments (3)", one open at a time.
- Contribution statement: one item per year, "2026 contributions".

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| All values hard-coded, 0 variables | | tokens | §8 #22, §6.4 |
| Radius 20/20/10/10 | | `radius-lg` | §8 #13, off scale |
| Radial gradient stroke | | `border-default` | no gradient tokens |
| `#000000` text | | `text-primary` | §8 #1 |
| Title weight 500 → 600 when open | | `content-accent` both states | 600 has no style (§8 #24); weight change reflows the line |
| Line height 20.83 (Auto) and 24 % | | `content-accent` 24, `content-regular` 24 | X3 |
| Indicator Solar `add-bold` / `minus-bold` | | Iconsax `add` / `minus` linear | §8 #39 |
| Fixed 72 height, fixed 480 gap | | padding + hug | Kinyarwanda titles wrap |
| Inner white panel in the expanded item | | one surface | simpler, no nested radii |
| Gap 14, padding 12/8/8/8, 20 | | `space-*` | §8 #11 |
| Missing hover, focus | | added | §8 #20 |

## 10. Open questions

1. **Indicator style.** Eric's filled indigo circle with a plus is loud when ten FAQs are stacked (ten indigo discs). Keep it (default, follows the draft) or use a plain `chevron-down` in `icon-default` that rotates on open?

## 11. Renders

- `shots/2220-625@2x.png` Eric's Accordion.
