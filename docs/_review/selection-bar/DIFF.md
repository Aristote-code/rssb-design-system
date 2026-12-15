# Selection bar: differences

No Figma source: the RSSB Figma library has no bulk-action or selection bar, so there is no Figma
comparison image. The reference is the floating bulk bar of ClickUp, Linear and Carbon (a dark bar
at the bottom centre with the count, a clear button, icon-and-label actions, a red delete and a
grouped More menu), rebuilt with RSSB tokens and components; no branding copied.

Intentional choices:

- Surface: the Guide's dark surface (bg-guide, text-on-guide, border-guide), because the system has
  no general inverse surface token (RSSB-GAP marker in selection-bar.tsx; Tooltip records the same gap).
- Controls: on-brand-ghost sm Buttons (white label, white veils, focus-ring-inverse), checked on
  bg-guide by check:contrast; the destructive action is the Destructive Button (red on its own fill),
  because text-error on bg-guide is under 3:1 (RSSB-GAP marker: a Button variant for inverse surfaces).
- Up to four actions, then More (ClickUp shows about five, Carbon four on wide screens).
- Below 640 the bar spans the window at the bottom, over the safe area or on top of a fixed
  BottomNavigation; the actions that do not fit go into More.
- Rows keep no actions: Table and List page drop the actions column (TableRowActions and the
  TableToolbar selection mode are removed).
