# Changelog

Every change to the RSSB design system that a product team needs to know, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/). Each file that `rssb add` and `rssb init` copy names the version it came from; `npx rssb status` lists the copies older than the repository. How a version is cut: `RELEASING.md`.

## [Unreleased]

### Added

- Foundations: an Accessibility page (`/foundations/accessibility`). The target is WCAG 2.2 AA. It lists what every pull request checks, what each component guarantees, and what a product team still checks by hand: a screen reader, zoom to 200% and real content in Kinyarwanda, French and English.
- Installation: a Testing section. It covers render checks with `rssb check` and adding axe to a product's own Playwright tests.
- CI: `.github/workflows/verify.yml` runs `npm run verify` on every pull request and on every push to `main`.
- `npm run check:docs` checks the `DESIGN.md` spacing role table against the components. Label to field (Field), buttons in a group (TableToolbar and TopBar actions), input and menu item padding, card and dialog padding, and empty state padding must each use their row's token.
- Getting started: a Localisation page (`/localisation`). It covers the three languages, `lang` on `<html>`, the `text` prop of every component, and numbers, money and dates with `Intl`.

### Changed

- Playwright (1.66.0) and axe-core (4.14.1) are devDependencies of `docs/`. After `npm ci` and `npx playwright install chromium`, the tests need nothing from outside the repository. `PLAYWRIGHT_PATH` and `AXE_PATH` still override them.
- axe now runs by default in every component test, in light and dark, with the WCAG 2.2 A and AA rules. A violation fails the test and names the rule, the selector and the page. `rssb check --render` and `rssb check <url>` run the same rules.
- Prop names follow one rule, now in `DESIGN.md` (Naming): `variant` is how it looks, `tone` what it means, `kind` what it is, `status` where a record is in its process; a deleting action is `variant="destructive"`, a problem message `tone="error"`.
- **Breaking for TypeScript:** `BadgeVariant` is now the look (`"soft" | "solid"`); the tones are `BadgeTone`. The rendered attributes follow the new names: Badge, Alert, Toast and ProgressBar write `data-tone`, EmptyState `data-kind`, Spinner and PromoCard `data-variant`, and Badge's `data-variant` is now soft or solid.
- The specs of Drawer, Modal and DropdownMenu are named for the root export; `propsOf` names the part their top-level props describe (`DrawerContent`, `ModalContent`, `DropdownMenuItem`).
- A component's own fixed words (Close, Remove, Dismiss, Menu, Clear search, "(opens in a new tab)", the screen-reader names) go in one prop, `text`, with an exported `<Name>Text` type and an English `default<Name>Text`. The rule is in `DESIGN.md` (Naming). The API tables list each component's `text` keys.
- EmailPreview: the plain-text twin is now `plainText`; `text` holds the preview's own words, as on every other component.
- Rating: the star words are `text.stars`, beside the other rating words.

### Deprecated

Each old name still works until the next minor version; the new name wins when both are set, and `npm run lint:usage` and `rssb check` name the replacement.

- Badge `variant` with a tone value (`neutral`, `primary`, `success`, `warning`, `error`): use `tone`.
- Badge `appearance` (`soft`, `solid`): use `variant`. The `BadgeAppearance` type: use `BadgeVariant`. `badgeStatusVariants`: use `badgeStatusTones`.
- Alert `variant`: use `tone`. The `AlertVariant` type: use `AlertTone`.
- Toast `variant`, and the `variant` option of `toast()`: use `tone`. The `ToastVariant` type: use `ToastTone`.
- StatCard `tone="positive"` and `tone="negative"`: use `tone="success"` and `tone="error"`.
- Spinner `tone` (`brand`, `current`): use `variant` (`primary`, `current`). The `SpinnerTone` type: use the `variant` values.
- ProgressBar `status` (`active`, `success`, `error`): use `tone` (`primary`, `success`, `error`). The `ProgressBarStatus` type: use `ProgressBarTone`.
- EmptyState `variant`: use `kind`. The `EmptyStateVariant` type: use `EmptyStateKind`.
- PromoCard `size` (`compact`, `banner`): use `variant`. The `PromoCardSize` type: use `PromoCardVariant`.
- ModalContent and DrawerContent `closeLabel`: use `text={{ close }}`.
- MasterDetail `closeLabel`: use `text={{ close }}`.
- PopoverContent and PopoverHeader `closeLabel`: use `text={{ close }}`.
- Tag `removeLabel`: use `text={{ remove: (label) => ... }}`.
- PromoCard `dismissLabel`: use `text={{ dismiss }}`.
- Link `newTabLabel`: use `text={{ newTab }}`.
- SearchField `clearLabel`: use `text={{ clear }}`.
- Breadcrumbs `label`: use `text={{ navigation }}`. `moreLabel` and `moreLabelOne`: use `text={{ moreLevels: (count) => ... }}`. BreadcrumbItem `currentLabel`: use `text={{ current }}`.
- SideNavigation `collapseLabel`, `expandLabel`, `closeLabel` and `drawerTitle`: use `text={{ collapse, expand, close, drawerTitle }}`.
- SideNavigationTrigger `label`: use `text={{ menu }}`. SideNavigationHeader `appsLabel` and `currentLabel`: use `text={{ switchProduct, current }}`.
- TopBar `menuLabel`: use `text={{ menu }}`. TopBarLanguage `label`: use `text={{ language }}`. TopBarNotifications `label`: use `text={{ notifications }}`; `countLabel`: use `text={{ unread: (count) => ... }}`.
- AppShell `navigationLabel`: use `text={{ navigation }}`.
- Announcement `labels`: use `text`. The `AnnouncementLabels` type: use `AnnouncementText`.
- Rating `labels`: use `text={{ stars }}`.
- EmailPreview `labels`: use `text`. A string in `text` (the plain-text email): use `plainText`.

### Fixed

- Top bar: from 1024, a breadcrumb trail too long for the start of the bar no longer runs under the search. The trail folds its parents first, then shortens the current page, never below 160; when it still does not fit, the bar leaves it out. This happens between about 1024 and 1150 with the Side navigation open. Copy `top-bar.tsx` and `breadcrumbs.tsx` again.
- Breadcrumbs: a current page cut on one line (as in the Top bar) now folds a parent before it is shortened, as a wrapped one already did.

## [0.1.0] - 2026-12-15

The first version.

### Added

- Tokens: 327 in `tokens/tokens.json`, the single source. 200 colour (every one with a light and a dark value), 77 spacing and size, 11 shadow, 10 motion, 9 gradient, 7 radius, 5 border, 4 layer, 3 breakpoint and 1 blur. Generated from them: `tokens.css` and a Tailwind CSS 3.4 preset with one class per token.
- Foundations: 8 pages (Colour, Gradients, Typography, Spacing, Radius, Shadow, Icons, Illustration), 159 icons, 18 illustrations and 14 country flags.
- Components: 107, each with a machine spec (`specs/<id>.spec.json`), a guide with good and bad examples (`specs/<id>.md`), a docs page and a browser test. By group: Actions 2, Forms 30, Display 36, Feedback 2, Overlays 10, Navigation 12, Layout 5, screen-level components 9 (in Patterns) and Icon 1 (in Foundations). Status: 106 `approved`; Announcement is `draft`.
- Patterns: 15 pattern pages, 12 page layouts (L1 to L12), and 3 guides: the rules for every screen, Prompt to layout, and how the rules are enforced.
- Messages: the RSSB email (its parts, `EmailTemplate` and 10 ready emails) and 5 text messages, one of them also in Kinyarwanda and French.
- The checker (`checker/`): the `rssb` CLI (`check`, `fix`, `report`, `layout`, `init`, `add`), an MCP server with 7 tools, and the `rssb` skill. It reads its 285 rules from the design system's own files.
- The Helper: Guide and Guide panel, the components that walk a person through a task, and the docs site's helper built on them, rule-based on the static site, with an optional model-backed function tested on 80 situations.
- Versions: the root `package.json` holds the version. `rssb init` and `rssb add` start each file they copy with one comment line naming the version and the file's path in the repository (`--force` replaces it); `rssb status` lists the copies older than the repository and `rssb version` prints the version.
- Status: a badge in the sidebar and in the page header marks any component that is not `approved`. Two pages in Getting started: Status (every component and pattern with its status) and Changelog (this file).
- `DESIGN.md` and `AGENTS.md`: the rules and how to build with them, for people and agents. Every docs page also as markdown, with `llms.txt` and `llms-full.txt`.
