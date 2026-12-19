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
| Colour `bg-*`, `text-*`, `border-*` | the token name: `bg-surface`, `text-muted`, `border-default` |
| Icon colour `icon-default`, `icon-strong`, `icon-brand` | `text-icon-default`, `text-icon-strong`, `text-icon-brand` |
| Spacing `space-N` | `p-N`, `gap-N`, `m-N` ...: the number is pixels (`p-16` is 16px, `p-4` is 4px) |
| Radius `radius-*` | `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-full` |
| Shadow `shadow-*` | the token name: `shadow-subtle`, `shadow-float` |
| Gradient `gradient-*`; blur `scrim-blur` | `bg-gradient-brand`, `bg-gradient-wash`; `backdrop-blur-scrim` (behind a scrim only) |
| Text style | one class: `text-content-regular` sets size, line height and weight |
| Icon box `icon-16`, `icon-20`, `icon-24` | `size-icon-16`, `size-icon-20`, `size-icon-24` |
| Motion | `duration-fast`, `ease-standard` |
| Focus ring | `focus-visible:focus-ring` |
| Breakpoints `breakpoint-sm/md/lg` (640, 768, 1024) | the only screens: `sm:`, `md:`, `lg:` (no `xl:`) |
| Stacking `z-sticky`, `z-overlay`, `z-popover`, `z-toast` | the token name: `z-overlay`; never a z-index number |

- Do: `<div className="rounded-xl border border-default bg-surface p-24" />`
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
| Page background; the App shell's content panel (from 1024) | `bg-page` |
| Cards, panels | `bg-surface` |
| Dialogs, menus, popovers | `bg-raised` + `shadow-float` |
| Hover rows, figure tiles (StatCard), quiet fills (the Top bar search, the User chip, tiles inside a card) | `bg-subtle` |
| The App shell's canvas from 1024: the window behind the side menu, the Top bar's strip and the page panel (the search and the User chip take `bg-surface` on it); `#F4F5F8`, the RSSB member portal's page background | `bg-canvas` |
| Chips, tags | `bg-muted` |
| Brand tint, for exactly these: the selected menu item, selected rows and chips, the StatCard banner, information notices. Never an ordinary card | `bg-primary-subtle` |
| A brand gradient surface (see Gradients below): the member summary, the promo card (side menu or banner); the brand panel of a sign-in page; a landing page's intro strip | `bg-gradient-brand`; `bg-gradient-brand-deep`; `bg-gradient-wash` (or none) |
| The main action: the primary Button's fill (over its `bg-primary` fallback), set by the Button | `bg-gradient-action` |
| The one action on a brand gradient surface (the `on-brand` Button, the bell on it), with `text-on-primary`; a quiet control there is `on-brand-ghost` | `bg-brand-accent` |
| Error, warning, success, info banners and badges | `bg-error-subtle`, `bg-warning-subtle`, `bg-success-subtle`, `bg-info-subtle` |
| Behind a modal or drawer (the scrim), the page blurred behind it | `bg-scrim` + `backdrop-blur-scrim` |
| Dividers, card and table outlines (decorative) | `border-default` |
| Resting edge of every control (Button Outline, input, select, checkbox, radio, switch, tag), set by the component; Destructive Button in red; hover edge of a link or selectable Card | `border-soft`; `border-error-soft`; `border-strong` |
| Field edge on hover and focus; selected card edge | `border-primary`; `border-selected` |
| Avatar fallback fill; progress indicator | `bg-avatar`; `bg-progress` |
| Input in error; callout edges | `border-error`; `border-warning`, `border-success`, `border-info` |
| Focus ring (only); on the destructive Buttons; on a control that sits on a brand gradient | `border-focus`; `border-focus-error`; `border-focus-inverse` |
| Icon beside text; icon that is the action; standalone bulk icon | `icon-default`; `icon-strong`; `icon-brand` |

- Put a text token only on the backgrounds its `usage` note in `tokens.json` names. `text-muted` on `bg-primary-subtle` is not checked: use `text-primary` there.
- Button state tokens (`bg-secondary`, `bg-primary-hover`, `text-on-secondary`, `bg-error`, `text-on-error`, `border-soft`, `border-error-soft`, `border-focus-error`, `shadow-control`, every `*-hover`, `*-pressed` and `*-disabled` fill) belong to Button and the controls their usage notes name. Use the component; do not rebuild it from them. Every control rests on one light edge, `border-soft` (`border-error-soft` on Destructive), with `shadow-control` under field boxes and the Outline Button: it only has to stay visible. The states carry the strong signal at 3:1: hover and focus `border-primary` with the focus ring, error `border-error`, checked and on fills. Never give a control a `border-strong` or `border-default` resting edge (a read-only field, which is not editable, keeps `border-default`), and never drop a state edge to make it quieter.
- A token whose note says "Fill only: never a text colour" is never text.
- `brand-navy` is for the RSSB logo artwork only, never UI.
- A gradient ([Gradients](docs/app/foundations/gradients/page.tsx)) is a surface with a job, only where the table above names it: one in the content panel, plus the side menu's one promo card (`global/two-gradients`); never the Top bar, a table, a field or text. A gradient fill only through the `primary` Button and the gradient surfaces. Every gradient is eased (no visible end) by `npm run tokens`. Text on a brand gradient is `text-on-primary`; its one action is the `on-brand` Button (flat: a gradient button would vanish on it) and a quiet control is `on-brand-ghost`, both with the white focus ring, and both only on a gradient (lint `on-brand-surface`). Never write one by hand (lint `hand-gradient`): `bg-gradient-brand`, never a Tailwind gradient class.
  Do: `<PromoCard variant="compact" title="Want to go further?" description="Contribute voluntarily and build a stronger pension." action={<Button variant="on-brand">Start contributing</Button>} />`
- Status is never colour alone: always a word ("Paid", "Overdue"); an icon, if any, is its `status-*` icon beside the word.
- A callout is its status fill, its status border and its status text: `bg-info-subtle border border-info text-info`. Body copy inside it can be `text-primary`.

## Type

Font: `font-sans` (DM Sans) for all product text. `font-mono` is for code in developer tools only. Apply a style with its one class, `text-<style>`: it sets size, line height and weight together (in CSS, the three variables `--rssb-type-<style>-size`, `-line-height`, `-weight`).

- Do: `className="text-content-regular text-primary"`
  Don't: `className="text-[15px] leading-[22px] font-semibold"`

| Role | Style |
|---|---|
| Page title in a product screen | the PageHeader's `h1`: visually hidden (`<PageHeader title="…" hideTitle />`) on every page reached from the side menu, whose selected item and the Top bar's breadcrumb already say where the person is; `feature-bold` (24/32) on a record page or a step of a flow, where it names the record or the step |
| Section title in a product screen | the title its component draws (Card, FormSection, TableToolbar); a heading of your own `highlight-medium` (18/24), never larger than the page title |
| Page title on a public or marketing page; its sections | `heading-3` (40/48); `heading-4` (32/38) |
| Landing page title; section | `heading-1`; `heading-2` |
| Marketing hero only | `display-1`, `display-2` |
| A figure in a StatCard; the page's one hero figure | `heading-4` (32/38) from 640, `hero-bold` (28/36) below; `heading-3` (40/48) |
| Card or panel title | `feature-bold` (24/32); small card `content-bold` |
| Dialog title | `highlight-medium` (18/24) |
| Lead paragraph | `feature-standard` |
| Body copy, input values | `content-regular` (16/24) |
| List item title | `content-accent` |
| Field label, helper text, dropdown item | `caption-medium` (14/20) |
| Table cell, secondary line, caption | `caption-regular` |
| Table header | `caption-medium` in `text-secondary`, no fill band |
| Badge label (both sizes), counter | `caption-medium` (14/20) |
| Button label | set by Button `size`; never style it |

- Pick the heading element by document outline (one `h1`, no skipped levels), then the style by role.
- In a product screen the `PageHeader` title is the page's one `h1`; the `TopBar` carries no `h1` unless the screen has no PageHeader (a phone sub-screen). Never restyle a page title bigger.
  Do: `<PageHeader title="Claims" />` under a `<TopBar />` with no title
  Don't: `<h1 className="text-heading-3 text-primary">Claims</h1>` in a product screen
- There is one type ramp, the same on every screen size. Do not invent in-between sizes; report the need.
- Every number that is compared uses tabular figures (`tabular-nums`): figures, amounts, counts, dates, numeric table cells, pagination; a numeric table column aligns to the end, its header too (`align="end"`).

## Spacing and layout

Spacing is on a 4px grid: `space-0`, `space-4`, `space-8`, `space-12`, `space-16`, `space-24`, `space-32`, `space-40`, `space-48`, `space-64`. `space-2` is for hairline gaps inside dense components only.

| Use | Token |
|---|---|
| Icon to text in small controls; label to field | `space-4` |
| Between buttons in a group | `space-8` |
| Input and menu item padding | `space-12` |
| Card and field padding; between related fields | `space-16` |
| Card and dialog padding; between form groups | `space-24` |
| Between sections | `space-32` |
| Large section gaps | `space-40`, `space-48` |
| Empty state padding; page-level gaps | `space-64` |

- Spacing classes are named in pixels, like the tokens: `p-16` is 16px (`space-16`), `gap-8` is 8px. Tailwind's 4px units do not apply.
- Do: `<div className="flex gap-8" />`
  Don't: `<div className="flex gap-[10px]" />`
- Space siblings with `gap` on the flex or grid parent, not margins on children.
- A row or column of things is a flex parent with a spacing class (`flex flex-col gap-16`, `flex flex-wrap gap-8`). There is no Stack component: the preset and lint already keep the gap on the scale, and a wrapper would only rename `flex`.
- Like things side by side in columns (figures, cards, services) are a [Grid](specs/grid.md): one column below 640, two from 640, `columns` 2, 3 or 4 from 1024. Never a hand-written `grid-cols-3` or `grid-cols-4`, which keeps its columns on a phone.
  Do: `<Grid as="ul" columns={3} aria-label="Your figures">…</Grid>`
  Don't: `<div className="grid grid-cols-4 gap-16">…</div>`
- Never use values off the scale (6, 10, 14, 20): `p-6` has no class. If a layout needs one, report it.
- Widths: let content and the grid decide. Never fix the width of a button or label (principle 4).

## Size parity

Controls in the same row share one height: sm 36 (`control-sm-height`), md 40 (`control-md-height`), lg 48 (`control-lg-height`); the Button heights alias them. A medium input sits next to a medium button. The `link` Button is the exception: it has no padding and is as tall as its line of text, for an action that lines up with text (a card footer), never in a row of controls.

- Do: `<Button size="sm">Filter</Button>` in a toolbar of sm controls
  Don't: `<Button className="h-button-sm-height">Filter</Button>`
- Set size with the component's `size` prop. Never set height, padding or font size on a component.
- A control the Components table does not list: report it; do not build your own.

## Radius

Container radius goes by size: badges and checkboxes 4, controls 8, cards and modals 12, page-level cards and large panels 16. Corners are smoothed (Figma corner smoothing, the iOS look): the preset adds `corner-shape: superellipse(1.5)` to every `rounded-*` class except `rounded-full`, so use the classes and never a raw border radius.

| Use | Token |
|---|---|
| Badges, checkboxes, tags, small chips | `radius-sm` (4) |
| Controls: buttons, inputs, selects, dropdown menus | `radius-md` (8) |
| Tiles inside a card (subtle Card), callouts, empty states; modals (dialog container) | `radius-lg` (12) |
| Page-level cards (Card outline, a table's frame, a chart's card), figure tiles, the member summary; the App shell's content panel; drawers (every corner; the top corners of a bottom sheet) | `radius-xl` (16) |
| Pills, avatars, toggles, status dots, the User chip | `radius-full` |

- Do: `className="rounded-lg"`
  Don't: `className="rounded-[10px]"`
- Button radius is fixed by `button-radius`; never round a Button yourself.

## Elevation

Elevation is a background plus a shadow; there are three levels. Fills, not outlines: a surface with an edge never holds another surface with an edge (inside a Card, items are subtle tiles or plain rows divided by hairlines; figure tiles are fills with no edge), and shadows are only for things that float (menus, popovers, modals, toasts).

| Level | Background | Shadow |
|---|---|---|
| Page (from 1024 in the App shell: a `bg-page` panel set into the canvas (`bg-canvas`)) | `bg-page` | none |
| Card, panel | `bg-surface` | a `border-default` edge (the Card default); no shadow: nothing resting on the page has one |
| Dialog, drawer, menu, popover | `bg-raised` | `shadow-float` |

A modal or drawer sits on a `bg-scrim` layer that covers the page and blurs it (`backdrop-blur-scrim`, 8). Stacking, low to high: `z-sticky` (sticky header), `z-overlay` (scrim, dialog, drawer), `z-popover` (menus, so one opened in a dialog shows), `z-toast`.

A modal is centred, `radius-lg`, padded `space-24`, with the modal wash behind its header (red on an error tone), at most `dialog-max-height` tall with the body scrolling between `border-default` lines. Its icon sits in two shells (a 64 tinted circle, a 32 solid circle, a 16 icon) whose tone matches the main button: primary, `warning` for a time limit or a caution, `error` for a destructive confirmation; `success` is the exception, a green icon over a primary button when something is done, and so is a result the person must acknowledge (ModalHeader `result`: the status icon in the result's tone, success, warning or error, over a primary button; the title says the result in words). Details to check sit in a subtle Card with a DescriptionList. Which modal for which task (upload, review, reject with a reason, assign, export, password, session, preview, search) is the table "Which modal pattern" in [specs/modal.md](specs/modal.md); search across the product is the Command menu.

- Do: `box-shadow: var(--rssb-shadow-float);`
  Don't: `box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);`
- `shadow-focus-ring` is only for a control that cannot use an outline. `shadow-control` is the 1px lift the Button sets under Outline and Destructive: not an elevation level, never on cards, panels or fields.
- In dark, levels read mainly through `bg-surface` and `bg-raised`.

## Iconography

One icon set, one component: `<Icon name="…" />` from `@/components/ui/icon` ([specs/icon.md](specs/icon.md)). Names come from the `names` list in [specs/icon.spec.json](specs/icon.spec.json): 1.5 line icons on a 24 grid (Iconsax free), drawn in currentColor, in four styles of one drawing; the style follows the place, as the RSSB member portal draws its icons (82% bulk). Bulk (the drawing filled, its back shape at 0.4): side menu items, the leading icon of a labelled Button (pass `leadingIcon`; the Button draws it), card, row and modal-header icons, empty states, in `text-icon-brand` when it stands alone. Linear (the default): chevrons and arrows, the marks inside fields and menus, a trailing icon, and the only icon of an icon-only control, which must stay clear at 16 and 20. Two-tone (`twotone`, the line drawing with a 0.4 part): the search glyph of a search trigger. Bold (solid): a selected or active state (`variant={active ? "bold" : "linear"}` with `aria-current` or `aria-pressed` on the control) and solid marks (the Avatar's fallback person, the icon in a Modal or Drawer icon shell). Lint flags bulk in an icon-only control, a field or a menu, two-tone on anything but search in a control (`icon-bulk-in-control`), and bold as a control's resting look (`icon-bold-in-control`). In a Button, pass the icon name; the button sizes it (16 at `sm`, 20 at `md` and `lg`). An `iconOnly` child is `<Icon name="…" />` without `size`.

- Do: `<Button leadingIcon="add">Add dependant</Button>`
  Don't: `<Button leadingIcon={<Plus size={18} />}>Add dependant</Button>`
- Do: `<Icon name="empty-wallet" variant="bulk" size={24} className="text-icon-brand" />`
  Don't: `<Button iconOnly variant="ghost" aria-label="Edit claim"><Icon name="edit" variant="bulk" /></Button>`
- Do: `<Button iconOnly variant="ghost" aria-label="Favourite" aria-pressed={saved}><Icon name="star" variant={saved ? "bold" : "linear"} /></Button>`
  Don't: `<Button iconOnly variant="ghost" aria-label="Save claim"><Icon name="save-2" variant="bold" /></Button>`
- Colour comes from the text around the icon; to set it apart use `text-icon-default` or `text-icon-strong` (`text-icon-brand` for standalone bulk). Never another icon library, an `.svg` file, a hand-drawn `<svg>` or a text glyph (✕, →). Missing icon: report the gap. The icons are licensed for use inside the product only: never export them as files or a set ([ICONS-LICENSE.md](ICONS-LICENSE.md)).
- Icons are decorative by default. An icon with meaning of its own gets `aria-label`; an icon that is the whole control is named on the control.
- A status icon uses its status name: `status-success`, `status-warning` (triangle), `status-error` (octagon), `status-info`. Never Iconsax's `danger` or `warning`: they read backwards and lint flags them.

## Illustration

The RSSB illustration set (`docs/registry/illustrations`, [Illustration](docs/app/foundations/illustration/page.tsx)) is small pictures of RSSB screens built from the system's parts: a back card, one lifted card, grey skeleton content and one accent in indigo or a status colour. Use only drawings from the set; never stock art, emoji or a drawing made for one screen.

- Every EmptyState takes the drawing that fits its scenario as `media`, at both sizes, on pages, in cards and in table bodies: nothing yet, no results, an error, a wait or a success. Only when the set has no drawing does the icon in its soft circle (`empty-state-media`) show.
- 160 by 120 at every screen width. Decorative (`aria-hidden`); no text in the art; light and dark from the tokens.
- Motion follows the main action (hover or focus): steps of `duration-fast` on `ease-standard`, 600 to 750 ms in all; under reduced motion the state changes at once and nothing moves.

## Forms

- Order: label, field, then one message under the field. The hint sits there; an error takes its place, in `text-error` with the `status-error` icon, while the field draws `border-error`. A group (`Fieldset`, checkboxes, radios) is legend, hint, options, error: its hint is the instruction, read first, so it stays under the legend when the error shows under the options. The messages that show are linked with `aria-describedby`.
- Mark only optional fields: "(Optional)" after the label, lighter than it (`text-muted`). Required fields show no mark; the control carries `required` and `aria-required` (a required checkbox group, whose boxes cannot, ends its legend with a visually hidden "(Required)"). Never an asterisk. Keep words few: a noun-phrase label, a one-sentence hint; an option only its label and an optional description (no "or" before "None of these"). A group's legend is the question: over labelled fields it is `caption-bold` in `text-primary`, one step above their labels; over a set of checkboxes or radios it is their field label. A checkbox, radio or switch comes before its label; stack switches with no rule between rows.
- Never disable a submit button to signal missing input. Keep it enabled, validate on submit and explain each error next to its field.
- Work-gated actions are the one exception: an action that needs work finished first (Approve until every document is reviewed, Upload until a file is chosen) may be disabled, but only with the reason in visible text beside it ("2 of 3 documents reviewed"), linked with `aria-describedby` and kept up to date in a `role="status"` line. Missing or wrong input is never a reason.
  Do: `<Button disabled={reviewed < total} aria-describedby="review-count">Approve</Button>` with `<p id="review-count" role="status">2 of 3 documents reviewed</p>` beside it
  Don't: `<Button disabled={!form.valid}>Submit claim</Button>`

## Focus and accessibility

- Every interactive element shows a focus ring on keyboard focus: outline `focus-ring-width` in `border-focus` (indigo), `focus-ring-offset` away. The one exception is red: the `destructive` and `destructive-confirm` Buttons draw the same ring in `border-focus-error`. RSSB components already do this; never remove or restyle it.
  Do: `className="focus-visible:focus-ring"`
  Don't: `className="focus:outline-none"`
- Actions are buttons or links, never a `div` with `onClick`. Navigation is a link (Button `asChild` when it must look like a button).
- An icon-only control has an `aria-label` that names the action. Decorative icons are hidden from screen readers.
- Text meets 4.5:1 and controls 3:1 only on the pairs the token notes name; do not invent pairs. A control's resting edge (`border-soft`) is not held to 3:1; its hover, focus and error edges and the focus ring are (see Colour).
- Link error and helper text to its field with `aria-describedby`; announce results in a `role="status"` region.
- Transitions use `duration-fast` and `ease-standard` and stop under `prefers-reduced-motion` (`motion-reduce:transition-none`).
- Set `lang` on the page (`rw`, `en`, `fr`) and on any passage in another language.

## Writing

- Sentence case for every title, label and button: "Submit claim", not "Submit Claim" or "SUBMIT CLAIM". No full stop on buttons, headings or single-sentence labels.
- Buttons start with a verb and name the thing, one to three words: "Pay contribution", "Download statement". Never "OK", "Yes", "Click here", or "Submit" alone. Use the same verb as the page or dialog title: a "Remove dependant?" dialog confirms with "Remove dependant".
- Plain language: short sentences, everyday words, "you" for the member. Spell out terms on first use. Errors say what happened and how to fix it, next to the field: "Enter a date of birth in the past", not "Invalid input".
- Amounts: "RWF 694,842", the currency first. On a screen a non-breaking space joins them; in a text message a plain space (any special space drops a message to 70 characters). Never "Frw", never decimals for whole francs.
  Do: `<span className="tabular-nums">RWF&nbsp;694,842</span>`
  Don't: `<span>694,842.00 Frw</span>`
- All text comes from the translation files (rw, en, fr). No text in images; leave room for longer strings (principle 4).

## Naming

| Prop | What it says | Values |
|---|---|---|
| `variant` | How it looks | `primary`, `outline`, `ghost`, `soft`, `solid`, `card`, `tile` |
| `tone` | What it means: the status colour | `neutral`, `primary`, `info`, `success`, `warning`, `error` (each component takes some) |
| `kind` | What it is | Avatar `person` or `organisation`; ErrorPage `not-found`; IdNumberInput `national-id` |
| `status` | Where a record is in its process | DocumentItem `to-upload`; UserChip; MemberSummary |

- Danger: an action that deletes or cannot be undone is `variant="destructive"` (Button, DropdownMenuItem); a message or state about a problem is `tone="error"`. Red is for these two only, never for emphasis; Sign out, Cancel and Close are not destructive.
- Fixed words go in `text`; see [Localisation](docs/app/localisation/page.tsx).
- `size` is `sm`, `md` or `lg`; `md` is the default unless the component's spec says why not.
  - `md`: forms, pages and dialogs.
  - `lg`: mobile forms and one main action on a mobile screen.
  - `sm`: only dense desktop tables and toolbars used with a pointer; on touch screens use `md` or larger.

## Components

<!-- components:start (generated by npm run specs from docs/scripts/spec-meta/*.json; do not edit by hand) -->
| Component | Group | Rules for agents | Machine spec | Code to copy |
|---|---|---|---|---|
| Accordion | display | [specs/accordion.md](specs/accordion.md) | [specs/accordion.spec.json](specs/accordion.spec.json) | `docs/registry/ui/accordion.tsx` |
| Action footer | layout | [specs/action-footer.md](specs/action-footer.md) | [specs/action-footer.spec.json](specs/action-footer.spec.json) | `docs/registry/ui/action-footer.tsx` |
| Alert | feedback | [specs/alert.md](specs/alert.md) | [specs/alert.spec.json](specs/alert.spec.json) | `docs/registry/ui/alert.tsx` |
| Amount input | forms | [specs/amount-input.md](specs/amount-input.md) | [specs/amount-input.spec.json](specs/amount-input.spec.json) | `docs/registry/ui/amount-input.tsx` |
| App shell | layout | [specs/app-shell.md](specs/app-shell.md) | [specs/app-shell.spec.json](specs/app-shell.spec.json) | `docs/registry/ui/app-shell.tsx` |
| Avatar | display | [specs/avatar.md](specs/avatar.md) | [specs/avatar.spec.json](specs/avatar.spec.json) | `docs/registry/ui/avatar.tsx` |
| Avatar group | display | [specs/avatar-group.md](specs/avatar-group.md) | [specs/avatar-group.spec.json](specs/avatar-group.spec.json) | `docs/registry/ui/avatar-group.tsx` |
| Badge | display | [specs/badge.md](specs/badge.md) | [specs/badge.spec.json](specs/badge.spec.json) | `docs/registry/ui/badge.tsx` |
| Bottom navigation | navigation | [specs/bottom-navigation.md](specs/bottom-navigation.md) | [specs/bottom-navigation.spec.json](specs/bottom-navigation.spec.json) | `docs/registry/ui/bottom-navigation.tsx` |
| Breadcrumbs | navigation | [specs/breadcrumbs.md](specs/breadcrumbs.md) | [specs/breadcrumbs.spec.json](specs/breadcrumbs.spec.json) | `docs/registry/ui/breadcrumbs.tsx` |
| Button | actions | [specs/button.md](specs/button.md) | [specs/button.spec.json](specs/button.spec.json) | `docs/registry/ui/button.tsx` |
| Button group | actions | [specs/button-group.md](specs/button-group.md) | [specs/button-group.spec.json](specs/button-group.spec.json) | `docs/registry/ui/button-group.tsx` |
| Card | display | [specs/card.md](specs/card.md) | [specs/card.spec.json](specs/card.spec.json) | `docs/registry/ui/card.tsx` |
| Carousel | display | [specs/carousel.md](specs/carousel.md) | [specs/carousel.spec.json](specs/carousel.spec.json) | `docs/registry/ui/carousel.tsx` |
| Chart | display | [specs/chart.md](specs/chart.md) | [specs/chart.spec.json](specs/chart.spec.json) | `docs/registry/ui/chart.tsx` |
| Checkbox | forms | [specs/checkbox.md](specs/checkbox.md) | [specs/checkbox.spec.json](specs/checkbox.spec.json) | `docs/registry/ui/checkbox.tsx` |
| Combobox | forms | [specs/combobox.md](specs/combobox.md) | [specs/combobox.spec.json](specs/combobox.spec.json) | `docs/registry/ui/combobox.tsx` |
| Command menu | overlay | [specs/command-menu.md](specs/command-menu.md) | [specs/command-menu.spec.json](specs/command-menu.spec.json) | `docs/registry/ui/command-menu.tsx` |
| Comment thread | display | [specs/comment-thread.md](specs/comment-thread.md) | [specs/comment-thread.spec.json](specs/comment-thread.spec.json) | `docs/registry/ui/comment-thread.tsx` |
| Confirmation | patterns | [specs/confirmation.md](specs/confirmation.md) | [specs/confirmation.spec.json](specs/confirmation.spec.json) | `docs/registry/ui/confirmation.tsx` |
| Date picker | forms | [specs/date-picker.md](specs/date-picker.md) | [specs/date-picker.spec.json](specs/date-picker.spec.json) | `docs/registry/ui/date-picker.tsx` |
| Description list | display | [specs/description-list.md](specs/description-list.md) | [specs/description-list.spec.json](specs/description-list.spec.json) | `docs/registry/ui/description-list.tsx` |
| Divider | display | [specs/divider.md](specs/divider.md) | [specs/divider.spec.json](specs/divider.spec.json) | `docs/registry/ui/divider.tsx` |
| Document item | display | [specs/document-item.md](specs/document-item.md) | [specs/document-item.spec.json](specs/document-item.spec.json) | `docs/registry/ui/document-item.tsx` |
| Document viewer | display | [specs/document-viewer.md](specs/document-viewer.md) | [specs/document-viewer.spec.json](specs/document-viewer.spec.json) | `docs/registry/ui/document-viewer.tsx` |
| Drawer | overlay | [specs/drawer.md](specs/drawer.md) | [specs/drawer.spec.json](specs/drawer.spec.json) | `docs/registry/ui/drawer.tsx` |
| Dropdown menu | overlay | [specs/dropdown-menu.md](specs/dropdown-menu.md) | [specs/dropdown-menu.spec.json](specs/dropdown-menu.spec.json) | `docs/registry/ui/dropdown-menu.tsx` |
| Editable card | forms | [specs/editable-card.md](specs/editable-card.md) | [specs/editable-card.spec.json](specs/editable-card.spec.json) | `docs/registry/ui/editable-card.tsx` |
| Email preview | display | [specs/email-preview.md](specs/email-preview.md) | [specs/email-preview.spec.json](specs/email-preview.spec.json) | `docs/registry/ui/email-preview.tsx` |
| Empty state | display | [specs/empty-state.md](specs/empty-state.md) | [specs/empty-state.spec.json](specs/empty-state.spec.json) | `docs/registry/ui/empty-state.tsx` |
| Error pages | patterns | [specs/error-page.md](specs/error-page.md) | [specs/error-page.spec.json](specs/error-page.spec.json) | `docs/registry/ui/error-page.tsx` |
| Error summary | forms | [specs/error-summary.md](specs/error-summary.md) | [specs/error-summary.spec.json](specs/error-summary.spec.json) | `docs/registry/ui/error-summary.tsx` |
| Featured icon | display | [specs/featured-icon.md](specs/featured-icon.md) | [specs/featured-icon.spec.json](specs/featured-icon.spec.json) | `docs/registry/ui/featured-icon.tsx` |
| Field | forms | [specs/field.md](specs/field.md) | [specs/field.spec.json](specs/field.spec.json) | `docs/registry/ui/field.tsx` |
| File upload | forms | [specs/file-upload.md](specs/file-upload.md) | [specs/file-upload.spec.json](specs/file-upload.spec.json) | `docs/registry/ui/file-upload.tsx` |
| Filter bar | forms | [specs/filter-bar.md](specs/filter-bar.md) | [specs/filter-bar.spec.json](specs/filter-bar.spec.json) | `docs/registry/ui/filter-bar.tsx` |
| Flag | display | [specs/flag.md](specs/flag.md) | [specs/flag.spec.json](specs/flag.spec.json) | `docs/registry/ui/flag.tsx` |
| Form section | forms | [specs/form-section.md](specs/form-section.md) | [specs/form-section.spec.json](specs/form-section.spec.json) | `docs/registry/ui/form-section.tsx` |
| Form wizard | patterns | [specs/form-wizard.md](specs/form-wizard.md) | [specs/form-wizard.spec.json](specs/form-wizard.spec.json) | `docs/registry/ui/form-wizard.tsx` |
| Grid | layout | [specs/grid.md](specs/grid.md) | [specs/grid.spec.json](specs/grid.spec.json) | `docs/registry/ui/grid.tsx` |
| Guide | patterns | [specs/guide.md](specs/guide.md) | [specs/guide.spec.json](specs/guide.spec.json) | `docs/registry/ui/guide.tsx` |
| Guide panel | patterns | [specs/guide-panel.md](specs/guide-panel.md) | [specs/guide-panel.spec.json](specs/guide-panel.spec.json) | `docs/registry/ui/guide-panel.tsx` |
| Hover card | overlay | [specs/hover-card.md](specs/hover-card.md) | [specs/hover-card.spec.json](specs/hover-card.spec.json) | `docs/registry/ui/hover-card.tsx` |
| ID number input | forms | [specs/id-number-input.md](specs/id-number-input.md) | [specs/id-number-input.spec.json](specs/id-number-input.spec.json) | `docs/registry/ui/id-number-input.tsx` |
| Info tip | overlay | [specs/info-tip.md](specs/info-tip.md) | [specs/info-tip.spec.json](specs/info-tip.spec.json) | `docs/registry/ui/info-tip.tsx` |
| Input | forms | [specs/input.md](specs/input.md) | [specs/input.spec.json](specs/input.spec.json) | `docs/registry/ui/input.tsx` |
| Kbd | display | [specs/kbd.md](specs/kbd.md) | [specs/kbd.spec.json](specs/kbd.spec.json) | `docs/registry/ui/kbd.tsx` |
| Language switcher | navigation | [specs/language-switcher.md](specs/language-switcher.md) | [specs/language-switcher.spec.json](specs/language-switcher.spec.json) | `docs/registry/ui/language-switcher.tsx` |
| Link | navigation | [specs/link.md](specs/link.md) | [specs/link.spec.json](specs/link.spec.json) | `docs/registry/ui/link.tsx` |
| List row card | display | [specs/list-row-card.md](specs/list-row-card.md) | [specs/list-row-card.spec.json](specs/list-row-card.spec.json) | `docs/registry/ui/list-row-card.tsx` |
| Location select | forms | [specs/location-select.md](specs/location-select.md) | [specs/location-select.spec.json](specs/location-select.spec.json) | `docs/registry/ui/location-select.tsx` |
| Lookup and confirm | patterns | [specs/lookup.md](specs/lookup.md) | [specs/lookup.spec.json](specs/lookup.spec.json) | `docs/registry/ui/lookup.tsx` |
| Master-detail queue | patterns | [specs/master-detail.md](specs/master-detail.md) | [specs/master-detail.spec.json](specs/master-detail.spec.json) | `docs/registry/ui/master-detail.tsx` |
| Member summary | display | [specs/member-summary.md](specs/member-summary.md) | [specs/member-summary.spec.json](specs/member-summary.spec.json) | `docs/registry/ui/member-summary.tsx` |
| Modal | overlay | [specs/modal.md](specs/modal.md) | [specs/modal.spec.json](specs/modal.spec.json) | `docs/registry/ui/modal.tsx` |
| Month status | display | [specs/month-status.md](specs/month-status.md) | [specs/month-status.spec.json](specs/month-status.spec.json) | `docs/registry/ui/month-status.tsx` |
| Notification center | overlay | [specs/notification-center.md](specs/notification-center.md) | [specs/notification-center.spec.json](specs/notification-center.spec.json) | `docs/registry/ui/notification-center.tsx` |
| OTP input | forms | [specs/otp-input.md](specs/otp-input.md) | [specs/otp-input.spec.json](specs/otp-input.spec.json) | `docs/registry/ui/otp-input.tsx` |
| Page header | display | [specs/page-header.md](specs/page-header.md) | [specs/page-header.spec.json](specs/page-header.spec.json) | `docs/registry/ui/page-header.tsx` |
| Pagination | navigation | [specs/pagination.md](specs/pagination.md) | [specs/pagination.spec.json](specs/pagination.spec.json) | `docs/registry/ui/pagination.tsx` |
| Password strength | forms | [specs/password-strength.md](specs/password-strength.md) | [specs/password-strength.spec.json](specs/password-strength.spec.json) | `docs/registry/ui/password-strength.tsx` |
| Phone input | forms | [specs/phone-input.md](specs/phone-input.md) | [specs/phone-input.spec.json](specs/phone-input.spec.json) | `docs/registry/ui/phone-input.tsx` |
| Photo capture | forms | [specs/photo-capture.md](specs/photo-capture.md) | [specs/photo-capture.spec.json](specs/photo-capture.spec.json) | `docs/registry/ui/photo-capture.tsx` |
| Popover | overlay | [specs/popover.md](specs/popover.md) | [specs/popover.spec.json](specs/popover.spec.json) | `docs/registry/ui/popover.tsx` |
| Print layout | patterns | [specs/print-document.md](specs/print-document.md) | [specs/print-document.spec.json](specs/print-document.spec.json) | `docs/registry/ui/print-document.tsx` |
| Progress bar | display | [specs/progress-bar.md](specs/progress-bar.md) | [specs/progress-bar.spec.json](specs/progress-bar.spec.json) | `docs/registry/ui/progress-bar.tsx` |
| Progress circle | display | [specs/progress-circle.md](specs/progress-circle.md) | [specs/progress-circle.spec.json](specs/progress-circle.spec.json) | `docs/registry/ui/progress-circle.tsx` |
| Promo card | display | [specs/promo-card.md](specs/promo-card.md) | [specs/promo-card.spec.json](specs/promo-card.spec.json) | `docs/registry/ui/promo-card.tsx` |
| QR code | display | [specs/qr-code.md](specs/qr-code.md) | [specs/qr-code.spec.json](specs/qr-code.spec.json) | `docs/registry/ui/qr-code.tsx` |
| Radio | forms | [specs/radio.md](specs/radio.md) | [specs/radio.spec.json](specs/radio.spec.json) | `docs/registry/ui/radio.tsx` |
| Rating | forms | [specs/rating.md](specs/rating.md) | [specs/rating.spec.json](specs/rating.spec.json) | `docs/registry/ui/rating.tsx` |
| Rich text editor | forms | [specs/rich-text-editor.md](specs/rich-text-editor.md) | [specs/rich-text-editor.spec.json](specs/rich-text-editor.spec.json) | `docs/registry/ui/rich-text-editor.tsx` |
| Scroll area | layout | [specs/scroll-area.md](specs/scroll-area.md) | [specs/scroll-area.spec.json](specs/scroll-area.spec.json) | `docs/registry/ui/scroll-area.tsx` |
| Search field | forms | [specs/search-field.md](specs/search-field.md) | [specs/search-field.spec.json](specs/search-field.spec.json) | `docs/registry/ui/search-field.tsx` |
| Section nav | navigation | [specs/section-nav.md](specs/section-nav.md) | [specs/section-nav.spec.json](specs/section-nav.spec.json) | `docs/registry/ui/section-nav.tsx` |
| Segmented control | navigation | [specs/segmented-control.md](specs/segmented-control.md) | [specs/segmented-control.spec.json](specs/segmented-control.spec.json) | `docs/registry/ui/segmented-control.tsx` |
| Select | forms | [specs/select.md](specs/select.md) | [specs/select.spec.json](specs/select.spec.json) | `docs/registry/ui/select.tsx` |
| Side navigation | navigation | [specs/side-navigation.md](specs/side-navigation.md) | [specs/side-navigation.spec.json](specs/side-navigation.spec.json) | `docs/registry/ui/side-navigation.tsx` |
| Sign-in pages | patterns | [specs/auth-layout.md](specs/auth-layout.md) | [specs/auth-layout.spec.json](specs/auth-layout.spec.json) | `docs/registry/ui/auth-layout.tsx` |
| Signature pad | forms | [specs/signature-pad.md](specs/signature-pad.md) | [specs/signature-pad.spec.json](specs/signature-pad.spec.json) | `docs/registry/ui/signature-pad.tsx` |
| Skeleton | display | [specs/skeleton.md](specs/skeleton.md) | [specs/skeleton.spec.json](specs/skeleton.spec.json) | `docs/registry/ui/skeleton.tsx` |
| Skip link | layout | [specs/skip-link.md](specs/skip-link.md) | [specs/skip-link.spec.json](specs/skip-link.spec.json) | `docs/registry/ui/skip-link.tsx` |
| Slider | forms | [specs/slider.md](specs/slider.md) | [specs/slider.spec.json](specs/slider.spec.json) | `docs/registry/ui/slider.tsx` |
| Slot picker | forms | [specs/slot-picker.md](specs/slot-picker.md) | [specs/slot-picker.spec.json](specs/slot-picker.spec.json) | `docs/registry/ui/slot-picker.tsx` |
| Spinner | display | [specs/spinner.md](specs/spinner.md) | [specs/spinner.spec.json](specs/spinner.spec.json) | `docs/registry/ui/spinner.tsx` |
| Stat card | display | [specs/stat-card.md](specs/stat-card.md) | [specs/stat-card.spec.json](specs/stat-card.spec.json) | `docs/registry/ui/stat-card.tsx` |
| Stepper | navigation | [specs/stepper.md](specs/stepper.md) | [specs/stepper.spec.json](specs/stepper.spec.json) | `docs/registry/ui/stepper.tsx` |
| Summary total | display | [specs/summary-total.md](specs/summary-total.md) | [specs/summary-total.spec.json](specs/summary-total.spec.json) | `docs/registry/ui/summary-total.tsx` |
| Switch | forms | [specs/switch.md](specs/switch.md) | [specs/switch.spec.json](specs/switch.spec.json) | `docs/registry/ui/switch.tsx` |
| Table | display | [specs/table.md](specs/table.md) | [specs/table.spec.json](specs/table.spec.json) | `docs/registry/ui/table.tsx` |
| Table toolbar | display | [specs/table-toolbar.md](specs/table-toolbar.md) | [specs/table-toolbar.spec.json](specs/table-toolbar.spec.json) | `docs/registry/ui/table-toolbar.tsx` |
| Tabs | navigation | [specs/tabs.md](specs/tabs.md) | [specs/tabs.spec.json](specs/tabs.spec.json) | `docs/registry/ui/tabs.tsx` |
| Tag | display | [specs/tag.md](specs/tag.md) | [specs/tag.spec.json](specs/tag.spec.json) | `docs/registry/ui/tag.tsx` |
| Tag input | forms | [specs/tag-input.md](specs/tag-input.md) | [specs/tag-input.spec.json](specs/tag-input.spec.json) | `docs/registry/ui/tag-input.tsx` |
| Task list | navigation | [specs/task-list.md](specs/task-list.md) | [specs/task-list.spec.json](specs/task-list.spec.json) | `docs/registry/ui/task-list.tsx` |
| Text message preview | display | [specs/sms-preview.md](specs/sms-preview.md) | [specs/sms-preview.spec.json](specs/sms-preview.spec.json) | `docs/registry/ui/sms-preview.tsx` |
| Textarea | forms | [specs/textarea.md](specs/textarea.md) | [specs/textarea.spec.json](specs/textarea.spec.json) | `docs/registry/ui/textarea.tsx` |
| Time input | forms | [specs/time-input.md](specs/time-input.md) | [specs/time-input.spec.json](specs/time-input.spec.json) | `docs/registry/ui/time-input.tsx` |
| Timeline | display | [specs/timeline.md](specs/timeline.md) | [specs/timeline.spec.json](specs/timeline.spec.json) | `docs/registry/ui/timeline.tsx` |
| Toast | feedback | [specs/toast.md](specs/toast.md) | [specs/toast.spec.json](specs/toast.spec.json) | `docs/registry/ui/toast.tsx` |
| Tooltip | overlay | [specs/tooltip.md](specs/tooltip.md) | [specs/tooltip.spec.json](specs/tooltip.spec.json) | `docs/registry/ui/tooltip.tsx` |
| Top bar | navigation | [specs/top-bar.md](specs/top-bar.md) | [specs/top-bar.spec.json](specs/top-bar.spec.json) | `docs/registry/ui/top-bar.tsx` |
| Tree view | forms | [specs/tree-view.md](specs/tree-view.md) | [specs/tree-view.spec.json](specs/tree-view.spec.json) | `docs/registry/ui/tree-view.tsx` |
| User chip | display | [specs/user-chip.md](specs/user-chip.md) | [specs/user-chip.spec.json](specs/user-chip.spec.json) | `docs/registry/ui/user-chip.tsx` |
| Video player | display | [specs/video-player.md](specs/video-player.md) | [specs/video-player.spec.json](specs/video-player.spec.json) | `docs/registry/ui/video-player.tsx` |
| Icon | foundations | [specs/icon.md](specs/icon.md) | [specs/icon.spec.json](specs/icon.spec.json) | `docs/registry/ui/icon.tsx` + `docs/registry/ui/icon-data.ts` |

Draft, not for products until approved: Announcement.

Not in the system: none. Report the need; do not build them.
<!-- components:end -->
