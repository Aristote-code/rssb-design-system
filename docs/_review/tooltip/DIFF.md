# Tooltip: intentional differences

- Light surface instead of the dark default of both references: RSSB has no inverse surface token (RSSB-GAP `bg-inverse` / `text-on-inverse`, marked in tooltip.tsx). AlignUI's light variant is the model.
- No arrow, no supporting-text variant, one size: a tooltip is a short label; longer content is a Popover.
- 14px text (AlignUI) rather than Untitled's 12px: legibility and Kinyarwanda/French length.
- Max width uses `menu-max-width` (320) for the missing `tooltip-max-width` token (RSSB-GAP).
- The tooltip is not added as aria-describedby when its words equal the trigger's aria-label, so screen readers do not read the name twice.
