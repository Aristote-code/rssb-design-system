/* =============================================================================
   RSSB email tokens. GENERATED FILE, DO NOT EDIT BY HAND.
   Written by npm run tokens (docs/scripts/lib/email-tokens.mjs) from tokens/tokens.json.
   Mail clients have no CSS variables: an email writes these values into its inline styles.
   This is the one file besides app/tokens.css where colour literals live (check:tokens).
   ============================================================================= */

/** The token behind each role (for the docs and the tests). */
export const EMAIL_TOKEN_NAMES = {
  "page": "bg-canvas",
  "surface": "bg-surface",
  "subtle": "bg-subtle",
  "text": "text-primary",
  "secondary": "text-secondary",
  "muted": "text-muted",
  "link": "text-link",
  "action": "bg-primary",
  "onAction": "text-on-primary",
  "divider": "border-default"
} as const;

/** Light values: written inline. */
export const EMAIL_LIGHT = {
  "page": "#f4f5f8",
  "surface": "#ffffff",
  "subtle": "#f9f9fb",
  "text": "#10161d",
  "secondary": "#414e62",
  "muted": "#637083",
  "link": "#3725c7",
  "action": "#3725c7",
  "onAction": "#ffffff",
  "divider": "#e4e7ec"
} as const;

/** Dark values: written in the email's prefers-color-scheme: dark block (clients that honour it). */
export const EMAIL_DARK = {
  "page": "#0b1015",
  "surface": "#1a222c",
  "subtle": "#1a222c",
  "text": "#f9f9fb",
  "secondary": "#ced2da",
  "muted": "#97a1af",
  "link": "#afa8e9",
  "action": "#3725c7",
  "onAction": "#ffffff",
  "divider": "#414e62"
} as const;

/** Spacing in px (space-4 ... space-48). */
export const EMAIL_SPACE = {
  "s4": 4,
  "s8": 8,
  "s12": 12,
  "s16": 16,
  "s24": 24,
  "s32": 32,
  "s40": 40,
  "s48": 48
} as const;

/** Radius in px. */
export const EMAIL_RADIUS = {
  "sm": 4,
  "md": 8,
  "lg": 12
} as const;

/** Text styles in px: size, line height, weight. */
export const EMAIL_TYPE = {
  "featureBold": {
    "size": 24,
    "lineHeight": 32,
    "weight": 700
  },
  "contentRegular": {
    "size": 16,
    "lineHeight": 24,
    "weight": 400
  },
  "contentBold": {
    "size": 16,
    "lineHeight": 24,
    "weight": 700
  },
  "captionRegular": {
    "size": 14,
    "lineHeight": 20,
    "weight": 400
  },
  "captionMedium": {
    "size": 14,
    "lineHeight": 20,
    "weight": 500
  },
  "captionBold": {
    "size": 14,
    "lineHeight": 20,
    "weight": 700
  }
} as const;

/** The system font stack (web fonts do not load in mail clients): DM Sans first, then the fallbacks. */
export const EMAIL_FONT = "\"DM Sans\", system-ui, sans-serif";

export type EmailRole = keyof typeof EMAIL_LIGHT;
