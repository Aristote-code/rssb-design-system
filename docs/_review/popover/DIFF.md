# Popover: intentional differences

- 16 padding and `radius-lg` (AlignUI 20 / 16): matches the RSSB menu and card density.
- No arrow (AlignUI shows one): menus and tooltips in RSSB have none either.
- Title is a required prop and names the dialog; AlignUI leaves it to the content.
- Always non-modal: a blocking task is a Dialog. Focus opens on the first control after the title row, never the close button.
- Width uses `menu-max-width` (320) for the missing `popover-width` token (RSSB-GAP).
