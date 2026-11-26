/**
 * Docs chrome map: the CSS variables the docs site itself uses (sidebar, top bar,
 * tables, code blocks, the Tailwind config), and what each one points at.
 *
 * These are NOT RSSB tokens. They exist so the AlignUI-style chrome keeps its
 * measured layout while taking every colour and the font from the RSSB tokens.
 * scripts/build-tokens.mjs writes them after the RSSB tokens in app/tokens.css.
 *
 * Value syntax:
 *   "{name}"  an RSSB token from tokens/tokens.json, written as var(--rssb-name)
 *   anything else is written as it is (chrome-only measurements, AlignUI values)
 *
 * `light` holds every chrome variable. `dark` holds only those whose target
 * changes with the theme (RSSB semantic tokens already switch on their own).
 */

/** Spacing utilities the Tailwind config exposes (p-14 = var(--space-14)). */
const SPACE_KEYS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 34, 36, 40, 42, 44, 48, 52, 56, 64, 80, 84];
/** Steps that exist on the RSSB spacing scale; the others are AlignUI measurements. */
const RSSB_SPACE = new Set([0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64]);

export const loadedSansVar = "--font-dm-sans"; // set on <html> by next/font/google in app/layout.tsx

export const sections = [
  {
    title: "Colours (aliases of RSSB semantic tokens; a few chrome-only roles alias primitives)",
    light: {
      "--color-bg": "{bg-page}",
      "--color-bg-subtle": "{bg-subtle}",
      "--color-bg-muted": "{bg-muted}",
      "--color-surface": "{bg-surface}",
      "--color-surface-overlay": "{bg-raised}",
      "--color-text-strong": "{text-primary}",
      "--color-text": "{text-secondary}",
      "--color-text-muted": "{text-muted}",
      "--color-icon": "{icon-default}",
      "--color-icon-strong": "{icon-strong}",
      "--color-text-disabled": "{text-disabled}",
      "--color-border": "{border-default}",
      "--color-border-strong": "{neutral-300}",
      "--color-accent": "{bg-primary}",
      "--color-accent-hover": "{bg-primary-hover}",
      "--color-accent-pressed": "{bg-primary-pressed}",
      "--color-accent-text": "{text-link}",
      "--color-accent-text-hover": "{text-link-hover}", // link text on hover; --color-accent-hover is a fill only
      "--color-accent-subtle": "{bg-primary-subtle}",
      "--color-accent-border": "{primary-200}",
      "--color-on-accent": "{text-on-primary}",
      "--color-inverse-bg": "{neutral-900}",
      "--color-inverse-bg-hover": "{neutral-700}",
      "--color-inverse-bg-pressed": "{neutral-600}",
      "--color-inverse-text": "{white}",
      "--color-focus": "{border-focus}",
      "--color-overlay": "#10161d52",
      "--color-code-keyword": "{text-link}",
      "--color-code-string": "{neutral-800}",
      "--color-code-component": "{primary-700}",
      "--color-code-comment": "{text-muted}",
      "--color-code-plain": "{neutral-700}",
      "--color-code-line-number": "{text-muted}",
    },
    dark: {
      "--color-border-strong": "{neutral-600}",
      "--color-accent-border": "{primary-700}",
      "--color-inverse-bg": "{neutral-50}",
      "--color-inverse-bg-hover": "{neutral-200}",
      "--color-inverse-bg-pressed": "{neutral-300}",
      "--color-inverse-text": "{neutral-900}",
      "--color-overlay": "#0000008f",
      "--color-code-string": "{neutral-100}",
      "--color-code-component": "{primary-200}",
      "--color-code-plain": "{neutral-300}",
    },
  },
  {
    title: "Chrome shadows (AlignUI recipes, tinted with RSSB neutral-900 in light)",
    light: {
      "--shadow-xs": "0 1px 2px 0 #10161d0f, 0 0 0 1px #10161d0a",
      "--shadow-raised": "0 1px 3px 0 #10161d14, 0 0 0 1px #10161d14",
      "--shadow-overlay": "0 16px 32px -12px #10161d29, 0 0 0 1px #10161d0f",
      "--shadow-swatch-band": "inset 0 -1px 0 0 #10161d0f",
    },
    dark: {
      "--shadow-xs": "0 1px 2px 0 #00000066, 0 0 0 1px #ffffff0f",
      "--shadow-raised": "0 1px 3px 0 #00000080, 0 0 0 1px #ffffff1a",
      "--shadow-overlay": "0 16px 32px -12px #00000099, 0 0 0 1px #ffffff14",
      "--shadow-swatch-band": "inset 0 -1px 0 0 #ffffff14",
    },
  },
  {
    title: "Spacing (RSSB steps alias the RSSB scale; the rest are AlignUI measurements)",
    light: Object.fromEntries(SPACE_KEYS.map((k) => [`--space-${k}`, RSSB_SPACE.has(k) ? `{space-${k}}` : `${k}px`])),
  },
  {
    title: "Layout sizes (measured from the AlignUI reference)",
    light: {
      "--size-shell-max": "1488px",
      "--size-sidebar": "280px",
      "--size-shell-gap": "56px",
      "--size-topbar": "84px",
      "--size-topbar-mobile": "64px",
      "--size-content-max": "768px",
      "--size-rail": "288px",
      "--size-search-trigger": "456px",
      "--size-search-dialog": "540px",
      "--size-search-offset": "160px",
      "--size-search-max-h": "580px",
      "--size-menu": "256px",
      "--size-popover": "320px",
      "--size-preview-min": "256px",
      "--size-code-max": "600px",
      "--size-swatch-min": "174px",
      "--size-swatch-band": "80px",
      "--size-table-min": "640px",
      "--border-width": "1px",
      "--focus-ring-width": "2px",
      "--focus-ring-offset": "2px",
    },
  },
  {
    title: "Radius (8, 16 and full alias RSSB; the rest are AlignUI measurements)",
    light: {
      "--radius-2xs": "5px",
      "--radius-xs": "6px",
      "--radius-sm": "{radius-md}",
      "--radius-md": "9px",
      "--radius-lg": "11px",
      "--radius-xl": "{radius-xl}",
      "--radius-2xl": "18px",
      "--radius-3xl": "20px",
      "--radius-full": "{radius-full}",
    },
  },
  {
    title: "Type (RSSB font families; the chrome type scale is the AlignUI measurement)",
    light: {
      "--font-sans": "{font-sans}",
      "--font-mono": "{font-mono}",
      "--font-weight-regular": "400",
      "--font-weight-medium": "500",
      "--font-weight-semibold": "550",
      "--text-tag": "11px",
      "--leading-tag": "12px",
      "--text-xs": "12px",
      "--leading-xs": "16px",
      "--text-sm": "14px",
      "--leading-sm": "20px",
      "--text-md": "16px",
      "--leading-md": "24px",
      "--text-lg": "18px",
      "--leading-lg": "28px",
      "--text-xl": "20px",
      "--leading-xl": "28px",
      "--text-2xl": "24px",
      "--leading-2xl": "32px",
      "--text-3xl": "32px",
      "--leading-3xl": "40px",
      "--text-code": "14px",
      "--leading-code": "22px",
      "--text-code-sm": "12px",
      "--leading-code-sm": "20px",
      "--tracking-h1": "-0.028em",
      "--tracking-heading": "-0.02em",
      "--tracking-lead": "-0.015em",
      "--tracking-body": "-0.01em",
      "--tracking-label": "-0.006em",
      "--tracking-caps": "0.04em",
    },
  },
  {
    title: "Motion",
    light: {
      "--duration-fast": "150ms",
      "--duration-base": "200ms",
      "--duration-slide": "300ms",
      "--duration-drawer": "450ms",
      "--duration-accordion": "600ms",
      "--ease-standard": "cubic-bezier(0.4, 0, 0.2, 1)",
      "--ease-out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      "--ease-drawer": "cubic-bezier(0.6, 0.6, 0, 1)",
      "--ease-tab": "cubic-bezier(0.65, 0, 0.35, 1)",
    },
  },
  {
    title: "Button (names read by the docs size spec, spacing figure and preview button; values are RSSB button tokens)",
    light: {
      "--button-radius": "{button-radius}",
      ...Object.fromEntries(
        ["sm", "md", "lg"].flatMap((s) => [
          [`--button-${s}-height`, `{button-${s}-height}`],
          [`--button-${s}-padding-y`, `{button-${s}-padding-y}`],
          [`--button-${s}-padding-x`, `{button-${s}-padding-x}`],
          [`--button-${s}-gap`, `{button-${s}-gap}`],
          [`--button-${s}-icon`, `{button-${s}-icon}`],
          [`--button-${s}-font-size`, `{type-button-${s}-label-size}`],
          [`--button-${s}-line-height`, `{type-button-${s}-label-line-height}`],
          [`--button-${s}-font-weight`, `{type-button-${s}-label-weight}`],
        ]),
      ),
    },
  },
];
