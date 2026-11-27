# RSSB design rules

Rules for building Rwanda Social Security Board (RSSB) screens. Every rule is checked by `npm run verify` (from `docs/`) or by review. If a rule and your idea disagree, the rule wins; if the system lacks what you need, report it (see `AGENTS.md`), never invent it.

Write theme-agnostic code with semantic tokens and both the light and the dark theme follow.

## Principles

1. Use the system or report the gap. No new colours, sizes, radii, shadows or components.
2. Choose tokens by role (`text-primary`, `bg-surface`), never by the colour you see.
3. One clear next step per view: one primary button.
4. Built for three languages. The system and its docs are in English; RSSB products ship in Kinyarwanda, English and French, and a label can grow by half. Never fix the width of text, let labels wrap, never truncate a button label.
   - Do: `<div className="flex flex-wrap gap-8"><Button>Submit claim</Button></div>`
     Don't: `<Button className="w-[120px] truncate">Submit claim</Button>`
5. Accessible by default: 4.5:1 text, visible focus, every action reachable by keyboard.

## How to use a token

Tokens are CSS variables `--rssb-<token>` in `docs/app/tokens.css`. The RSSB Tailwind preset (`docs/registry/tailwind/rssb-preset.cjs`, both generated from `tokens/tokens.json`) gives every semantic token a class named after it. In markup, use the class; write `var(--rssb-<token>)` only in CSS files.

| Token | Class |
|---|---|
| Colour `bg-*`, `text-*`, `border-*` | the token name: `bg-surface`, `text-muted`, `border-strong` |
| Icon colour `icon-default`, `icon-strong`, `icon-brand` | `text-icon-default`, `text-icon-strong`, `text-icon-brand` |
| Spacing `space-N` | `p-N`, `gap-N`, `m-N` ...: the number is pixels (`p-16` is 16px, `p-4` is 4px) |
| Radius `radius-*` | `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-full` |
| Shadow `shadow-*` | the token name: `shadow-subtle`, `shadow-float` |
| Text style | one class: `text-content-regular` sets size, line height and weight |
| Icon box `icon-16`, `icon-20`, `icon-24` | `size-icon-16`, `size-icon-20`, `size-icon-24` |
| Motion | `duration-fast`, `ease-standard` |
| Focus ring | `focus-visible:focus-ring` |
| Breakpoints `breakpoint-sm/md/lg` (640, 768, 1024) | the only screens: `sm:`, `md:`, `lg:` (no `xl:`) |
| Stacking `z-sticky`, `z-overlay`, `z-popover`, `z-toast` | the token name: `z-overlay`; never a z-index number |

- Do: `<div className="rounded-lg bg-surface p-24 shadow-subtle" />`
  Don't: `<div className="bg-white p-6 rounded-xl" />`
- Do: `color: var(--rssb-text-primary);`
  Don't: `color: #10161d;`
- Tailwind's own palette, spacing, radius, shadow, weight and line-height classes do not exist here (`bg-white`, `p-6`, `rounded-2xl`, `font-bold`). Every class with the token it reads is in `docs/registry/tailwind/rssb-classes.json`.
- Never write an arbitrary value when a class exists (`bg-[var(--rssb-bg-surface)]` is `bg-surface`), a literal colour (hex, `rgb()`, named), a raw length (`13px`, `p-[12px]`, `style={{ padding: 12 }}`) or a token you have not found in `tokens.json`.
- The docs site's own classes and variables (`text-text-muted`, `text-sm`, `rounded-docs-sm`, `--color-*`, `--space-*`) are docs chrome, not RSSB. Never use them in product UI.

## Colour

Use semantic tokens only. Primitives (`primary-600`, `neutral-500`, `error-700`, `white`, `disabled-grey` ...) exist so semantic tokens can point at them; product UI never names them.

- Do: `className="text-link"`
  Don't: `className="text-[var(--rssb-primary-600)]"`

| Role | Token |
|---|---|
| Headings, body copy, table and input values | `text-primary` |
| Supporting copy, descriptions, field labels | `text-secondary` |
| Helper text, captions, placeholders, meta (lightest readable grey) | `text-muted` |
| Links; hover | `text-link`; `text-link-hover` |
| Text on a `bg-primary` fill | `text-on-primary` |
| Error, warning, success, info messages | `text-error`, `text-warning`, `text-success`, `text-info` |
| Label of a disabled control (not Button) | `text-disabled` |
| Page background | `bg-page` |
| Cards, panels | `bg-surface` |
| Dialogs, menus, popovers | `bg-raised` + `shadow-float` |
| Hover rows, table headers, quiet fills | `bg-subtle` |
| Chips, tags | `bg-muted` |
| Selected rows | `bg-primary-subtle` |
| Error, warning, success, info banners and badges | `bg-error-subtle`, `bg-warning-subtle`, `bg-success-subtle`, `bg-info-subtle` |
| Behind a modal (the scrim) | `bg-scrim` |
| Dividers, card and table outlines (decorative) | `border-default` |
| Edges that identify a control (input, checkbox); soft edge of a labelled Button (Outline; Destructive in red), set by Button | `border-strong`; `border-soft`, `border-error-soft` |
| Field edge on hover and focus; selected card edge | `border-primary`; `border-selected` |
| Avatar fallback fill; progress indicator | `bg-avatar`; `bg-progress` |
| Input in error; callout edges | `border-error`; `border-warning`, `border-success`, `border-info` |
| Focus ring (only); on the destructive Buttons | `border-focus`; `border-focus-error` |
| Icon beside text; icon that is the action; standalone bulk icon | `icon-default`; `icon-strong`; `icon-brand` |

- Put a text token only on the backgrounds its `usage` note in `tokens.json` names. `text-muted` on `bg-primary-subtle` is not checked: use `text-primary` there.
- Button state tokens (`bg-secondary`, `bg-primary-hover`, `text-on-secondary`, `bg-error`, `text-on-error`, `border-soft`, `border-error-soft`, `border-focus-error`, `shadow-control`, every `*-hover`, `*-pressed` and `*-disabled` fill) belong to Button and the controls their usage notes name. Use the component; do not rebuild it from them. An edge needs 3:1 only when it is the only cue to a control: inputs, selects, checkboxes and radios use `border-strong`. A Button's label identifies it (WCAG 1.4.11 asks 3:1 only of what is needed to identify the control), so Outline and Destructive have a soft edge (`border-soft`, `border-error-soft`) that only has to stay visible. Never give a field a soft edge.
- A token whose note says "Fill only: never a text colour" is never text.
- `brand-navy` is for the RSSB logo artwork only, never UI.
- Status is never colour alone: always a word ("Paid", "Overdue"); an icon, if any, is its `status-*` icon beside the word.
- Red is for errors and for deleting or irreversible actions only, never for emphasis. Sign out, Cancel and Close are not destructive.
- A callout is its status fill, its status border and its status text: `bg-info-subtle border border-info text-info`. Body copy inside it can be `text-primary`.

## Type

Font: `font-sans` (DM Sans) for all product text. `font-mono` is for code in developer tools only. Apply a style with its one class, `text-<style>`: it sets size, line height and weight together (in CSS, the three variables `--rssb-type-<style>-size`, `-line-height`, `-weight`).

- Do: `className="text-content-regular text-primary"`
  Don't: `className="text-[15px] leading-[22px] font-semibold"`

| Role | Style |
|---|---|
| Page title in a product screen | `heading-3` (40/48) |
| Section title in a product screen | `heading-4` (32/38) |
| Landing page title; section | `heading-1`; `heading-2` |
| Marketing hero only | `display-1`, `display-2` |
| Dashboard total, large figure | `hero-bold` |
| Card or panel title | `feature-bold` (24/32); small card `content-bold` |
| Dialog title | `highlight-medium` (18/24) |
| Lead paragraph | `feature-standard` |
| Body copy, input values | `content-regular` (16/24) |
| List item title | `content-accent` |
| Field label, helper text, dropdown item | `caption-medium` (14/20) |
| Table cell, secondary line, caption | `caption-regular` |
| Table header | `caption-bold` |
| Badge label (both sizes), counter | `caption-medium` (14/20) |
| Button label | set by Button `size`; never style it |

- Pick the heading element by document outline (one `h1`, no skipped levels), then the style by role.
- There is one type ramp (no mobile ramp yet). Do not invent in-between sizes; report the need.

## Spacing and layout

Spacing is on a 4px grid: `space-0`, `space-4`, `space-8`, `space-12`, `space-16`, `space-24`, `space-32`, `space-40`, `space-48`, `space-64`. `space-2` is for hairline gaps inside dense components only.

| Use | Token |
|---|---|
| Icon to text in small controls | `space-4` |
| Label to field; between buttons in a group | `space-8` |
| Input and menu item padding | `space-12` |
| Card and field padding; between related fields | `space-16` |
| Card padding; between form groups | `space-24` |
| Dialog padding; between sections | `space-32` |
| Large section gaps | `space-40`, `space-48` |
| Empty state padding; page-level gaps | `space-64` |

- Spacing classes are named in pixels, like the tokens: `p-16` is 16px (`space-16`), `gap-8` is 8px. Tailwind's 4px units do not apply.
- Do: `<div className="flex gap-8" />`
  Don't: `<div className="flex gap-[10px]" />`
- Space siblings with `gap` on the flex or grid parent, not margins on children.
- Never use values off the scale (6, 10, 14, 20): `p-6` has no class. If a layout needs one, report it.
- Widths: let content and the grid decide. Never fix the width of a button or label (principle 4).

## Size parity

Controls in the same row share one height: sm 36 (`control-sm-height`), md 40 (`control-md-height`), lg 48 (`control-lg-height`); the Button heights alias them. A medium input sits next to a medium button. The `link` Button is the exception: it has no padding and is as tall as its line of text, for an action that lines up with text (a card footer), never in a row of controls.

- Do: `<Button size="sm">Filter</Button>` in a toolbar of sm controls
  Don't: `<Button className="h-button-sm-height">Filter</Button>`
- md is the default for forms, pages and dialogs; lg for mobile forms and one main action on a mobile screen. sm only in dense desktop tables and toolbars used with a pointer: on touch screens use md or larger.
- Set size with the component's `size` prop. Never set height, padding or font size on a component.
- A control the Components table does not list yet: report it; do not build your own.

## Radius

Container radius goes by size: controls 8, cards 12, modals and large panels 16.

| Use | Token |
|---|---|
| Badges, checkboxes, tags, small chips | `radius-sm` (4) |
| Controls: buttons, inputs, selects, dropdown menus | `radius-md` (8) |
| Cards, callouts, empty states | `radius-lg` (12) |
| Modals (dialog container), drawers, large panels | `radius-xl` (16) |
| Pills, avatars, toggles, status dots | `radius-full` |

- Do: `className="rounded-lg"`
  Don't: `className="rounded-[10px]"`
- Button radius is fixed by `button-radius`; never round a Button yourself.

## Elevation

Elevation is a background plus a shadow; there are three levels.

| Level | Background | Shadow |
|---|---|---|
| Page | `bg-page` | none |
| Card, panel | `bg-surface` | a `border-default` edge (the Card default), or `shadow-subtle` |
| Dialog, menu, popover | `bg-raised` | `shadow-float` |

A modal sits on a `bg-scrim` layer that covers the page. Stacking, low to high: `z-sticky` (sticky header), `z-overlay` (scrim, dialog, drawer), `z-popover` (menus, so one opened in a dialog shows), `z-toast`.

- Do: `box-shadow: var(--rssb-shadow-float);`
  Don't: `box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);`
- `shadow-focus-ring` is only for a control that cannot use an outline. `shadow-control` is the 1px lift the Button sets under Outline and Destructive: not an elevation level, never on cards, panels or fields.
- In dark, levels read mainly through `bg-surface` and `bg-raised`.

## Iconography

One icon set, one component: `<Icon name="…" />` from `@/components/ui/icon` ([specs/icon.md](specs/icon.md)). Names come from the `names` list in [specs/icon.spec.json](specs/icon.spec.json): 1.5 line icons on a 24 grid (Iconsax free), drawn in currentColor, in two styles of one drawing. Linear (the default) goes inside controls: Button, Input, Select, menus, field actions. Bulk (two-tone; the `bulk` variant: the drawing filled, its back shape at 0.4 of the colour) is for a standalone icon (a feature, category or card icon, an empty state, an onboarding step), in `text-icon-brand`; lint flags bulk inside a control. In a Button, pass the icon name; the button sizes it (16 at `sm`, 20 at `md` and `lg`). An `iconOnly` child is `<Icon name="…" />` without `size`.

| Use | Size |
|---|---|
| Beside caption text, dense table rows, chips, menu items | 16 (`icon-16`) |
| Beside body text, inputs (default) | 20 (`icon-20`) |
| Standalone action icon, empty state | 24 (`icon-24`) |

- Do: `<Button leadingIcon="add">Add dependant</Button>`
  Don't: `<Button leadingIcon={<Plus size={18} />}>Add dependant</Button>`
- Do: `<Icon name="empty-wallet" variant="bulk" size={24} className="text-icon-brand" />`
  Don't: `<Button iconOnly variant="ghost" aria-label="Edit claim"><Icon name="edit" variant="bulk" /></Button>`
- Colour comes from the text around the icon; to set it apart use `text-icon-default` or `text-icon-strong` (`text-icon-brand` for standalone bulk). Never another icon library, an `.svg` file, a hand-drawn `<svg>` or a text glyph (✕, →). Missing icon: report the gap. The icons are licensed for use inside the product only: never export them as files or a set ([ICONS-LICENSE.md](ICONS-LICENSE.md)).
- Icons are decorative by default. An icon with meaning of its own gets `aria-label`; an icon that is the whole control is named on the control.
- A status icon uses its status name: `status-success`, `status-warning` (triangle), `status-error` (octagon), `status-info`. Never Iconsax's `danger` or `warning`: they read backwards and lint flags them.

## Illustration

An RSSB illustration set is planned; the art is not commissioned yet ([Illustration](docs/app/foundations/illustration/page.tsx)). Until it exists, an empty state shows an RSSB Icon at 24 in a soft circle (`empty-state-media`), never a drawing, stock art or emoji.

- Only in empty states, onboarding and success pages; never in dense tools (tables, forms, dashboards).
- Sizes: `empty-state-media` (64) on a page, `empty-state-media-sm` (48) in a card; hidden below `sm:`.
- RSSB palette only, works on light and dark, no text in the art. Decorative: empty `alt`, or `aria-hidden` on inline SVG.

## Forms

- Order: label, field, then one message under the field. The hint sits there; an error takes its place, in `text-error` with the `status-error` icon, while the field draws `border-error`. A group (`Fieldset`, checkboxes, radios) is legend, hint, options, error: its hint is the instruction, read first, so it stays under the legend when the error shows under the options. The messages that show are linked with `aria-describedby`.
- Mark only optional fields: "(Optional)" after the label, lighter than it (`text-muted`). Required fields show no mark; the control carries `required` and `aria-required` (a required checkbox group, whose boxes cannot, ends its legend with a visually hidden "(Required)"). Never an asterisk. Keep words few: a noun-phrase label, a one-sentence hint; an option only its label and an optional description (no "or" before "None of these"). A group's legend is the question: over labelled fields it is `caption-bold` in `text-primary`, one step above their labels; over a set of checkboxes or radios it is their field label. A checkbox, radio or switch comes before its label; stack switches with no rule between rows.
- Never disable a submit button to signal missing input. Keep it enabled, validate on submit and explain each error next to its field.

## Focus and accessibility

- Every interactive element shows a focus ring on keyboard focus: outline `focus-ring-width` in `border-focus` (indigo), `focus-ring-offset` away. The one exception is red: the `destructive` and `destructive-confirm` Buttons draw the same ring in `border-focus-error`. RSSB components already do this; never remove or restyle it.
  Do: `className="focus-visible:focus-ring"`
  Don't: `className="focus:outline-none"`
- Actions are buttons or links, never a `div` with `onClick`. Navigation is a link (Button `asChild` when it must look like a button).
- An icon-only control has an `aria-label` that names the action. Decorative icons are hidden from screen readers.
- Text meets 4.5:1 and controls 3:1 only on the pairs the token notes name; do not invent pairs. A control's edge is held to 3:1 when it is the only cue (`border-strong`); a labelled Button's soft edge is not (see Colour).
- Link error and helper text to its field with `aria-describedby`; announce results in a `role="status"` region.
- Transitions use `duration-fast` and `ease-standard` and stop under `prefers-reduced-motion` (`motion-reduce:transition-none`).
- Set `lang` on the page (`rw`, `en`, `fr`) and on any passage in another language.

## Writing

- Sentence case for every title, label and button: "Submit claim", not "Submit Claim" or "SUBMIT CLAIM".
- Buttons start with a verb and name the thing, one to three words: "Pay contribution", "Download statement". Never "OK", "Yes", "Click here", or "Submit" alone.
- Use the same verb as the page or dialog title: a "Remove dependant?" dialog confirms with "Remove dependant".
- Plain language: short sentences, everyday words, "you" for the member. Spell out terms on first use.
- Errors say what happened and how to fix it, next to the field: "Enter a date of birth in the past", not "Invalid input".
- No full stop on buttons, headings or single-sentence labels.
- All text comes from the translation files (rw, en, fr). No text in images; leave room for longer strings (principle 4).

## Components

<!-- components:start (generated by npm run specs from docs/scripts/spec-meta/*.json; do not edit by hand) -->
| Component | Group | Rules for agents | Machine spec | Code to copy |
|---|---|---|---|---|
| Avatar | display | [specs/avatar.md](specs/avatar.md) | [specs/avatar.spec.json](specs/avatar.spec.json) | `docs/registry/ui/avatar.tsx` |
| Badge | display | [specs/badge.md](specs/badge.md) | [specs/badge.spec.json](specs/badge.spec.json) | `docs/registry/ui/badge.tsx` |
| Button | actions | [specs/button.md](specs/button.md) | [specs/button.spec.json](specs/button.spec.json) | `docs/registry/ui/button.tsx` |
| Card | display | [specs/card.md](specs/card.md) | [specs/card.spec.json](specs/card.spec.json) | `docs/registry/ui/card.tsx` |
| Checkbox | forms | [specs/checkbox.md](specs/checkbox.md) | [specs/checkbox.spec.json](specs/checkbox.spec.json) | `docs/registry/ui/checkbox.tsx` |
| Dropdown menu | overlay | [specs/dropdown-menu.md](specs/dropdown-menu.md) | [specs/dropdown-menu.spec.json](specs/dropdown-menu.spec.json) | `docs/registry/ui/dropdown-menu.tsx` |
| Empty state | display | [specs/empty-state.md](specs/empty-state.md) | [specs/empty-state.spec.json](specs/empty-state.spec.json) | `docs/registry/ui/empty-state.tsx` |
| Error summary | forms | [specs/error-summary.md](specs/error-summary.md) | [specs/error-summary.spec.json](specs/error-summary.spec.json) | `docs/registry/ui/error-summary.tsx` |
| Field | forms | [specs/field.md](specs/field.md) | [specs/field.spec.json](specs/field.spec.json) | `docs/registry/ui/field.tsx` |
| Input | forms | [specs/input.md](specs/input.md) | [specs/input.spec.json](specs/input.spec.json) | `docs/registry/ui/input.tsx` |
| OTP input | forms | [specs/otp-input.md](specs/otp-input.md) | [specs/otp-input.spec.json](specs/otp-input.spec.json) | `docs/registry/ui/otp-input.tsx` |
| Progress bar | display | [specs/progress-bar.md](specs/progress-bar.md) | [specs/progress-bar.spec.json](specs/progress-bar.spec.json) | `docs/registry/ui/progress-bar.tsx` |
| Radio | forms | [specs/radio.md](specs/radio.md) | [specs/radio.spec.json](specs/radio.spec.json) | `docs/registry/ui/radio.tsx` |
| Search field | forms | [specs/search-field.md](specs/search-field.md) | [specs/search-field.spec.json](specs/search-field.spec.json) | `docs/registry/ui/search-field.tsx` |
| Select | forms | [specs/select.md](specs/select.md) | [specs/select.spec.json](specs/select.spec.json) | `docs/registry/ui/select.tsx` |
| Skeleton | display | [specs/skeleton.md](specs/skeleton.md) | [specs/skeleton.spec.json](specs/skeleton.spec.json) | `docs/registry/ui/skeleton.tsx` |
| Spinner | display | [specs/spinner.md](specs/spinner.md) | [specs/spinner.spec.json](specs/spinner.spec.json) | `docs/registry/ui/spinner.tsx` |
| Switch | forms | [specs/switch.md](specs/switch.md) | [specs/switch.spec.json](specs/switch.spec.json) | `docs/registry/ui/switch.tsx` |
| Textarea | forms | [specs/textarea.md](specs/textarea.md) | [specs/textarea.spec.json](specs/textarea.spec.json) | `docs/registry/ui/textarea.tsx` |
| User chip | display | [specs/user-chip.md](specs/user-chip.md) | [specs/user-chip.spec.json](specs/user-chip.spec.json) | `docs/registry/ui/user-chip.tsx` |
| Icon | foundations | [specs/icon.md](specs/icon.md) | [specs/icon.spec.json](specs/icon.spec.json) | `docs/registry/ui/icon.tsx` + `docs/registry/ui/icon-data.ts` |

Not in the system yet: Scroll area, Modal, Accordion, Pagination, Table, Side navigation, Breadcrumbs. Report the need; do not build them.
<!-- components:end -->
