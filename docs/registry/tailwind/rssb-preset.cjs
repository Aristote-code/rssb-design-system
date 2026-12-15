// =============================================================================
// RSSB Tailwind preset. GENERATED FILE, DO NOT EDIT BY HAND.
// Source: tokens/tokens.json, written by docs/scripts/build-preset.mjs (npm run tokens).
// Every value is a var(--rssb-*) from tokens.css: load tokens.css before Tailwind.
//
// Setup (Tailwind CSS 3.4): copy this file and tokens.css into the product, then
//   // tailwind.config.ts
//   import rssb from "./rssb-preset.cjs";
//   export default { presets: [rssb], content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"] };
//
// Classes are the token names: bg-surface, text-muted, border-strong, p-16 (16px),
// gap-24, rounded-lg, shadow-float, text-content-regular (size + line height + weight),
// text-icon-default, size-icon-20, duration-fast, ease-standard, focus-visible:focus-ring.
// The full list with the token each class reads: rssb-classes.json.
// Tailwind's palette, spacing, radius, shadow and type scales are replaced, so p-6,
// bg-blue-600, rounded-2xl or font-bold do not exist. Primitives have no classes.
// =============================================================================
/** @type {import("tailwindcss").Config} */
module.exports = {
  // Default ring colour is a var(): use it as it is (no 50% opacity fallback literal).
  future: { respectDefaultRingColorOpacity: true },
  theme: {
    "screens": {
      "sm": "640px",
      "md": "768px",
      "lg": "1024px"
    },
    "colors": {
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "gray": {
        "400": "var(--rssb-text-muted)"
      }
    },
    "backgroundColor": {
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "page": "var(--rssb-bg-page)",
      "surface": "var(--rssb-bg-surface)",
      "raised": "var(--rssb-bg-raised)",
      "guide": "var(--rssb-bg-guide)",
      "guide-pill": "var(--rssb-bg-guide-pill)",
      "guide-row-hover": "var(--rssb-bg-guide-row-hover)",
      "guide-raised-hover": "var(--rssb-bg-guide-raised-hover)",
      "guide-dot": "var(--rssb-bg-guide-dot)",
      "subtle": "var(--rssb-bg-subtle)",
      "canvas": "var(--rssb-bg-canvas)",
      "muted": "var(--rssb-bg-muted)",
      "muted-hover": "var(--rssb-bg-muted-hover)",
      "secondary": "var(--rssb-bg-secondary)",
      "secondary-hover": "var(--rssb-bg-secondary-hover)",
      "secondary-disabled": "var(--rssb-bg-secondary-disabled)",
      "primary": "var(--rssb-bg-primary)",
      "action-hover": "var(--rssb-bg-action-hover)",
      "action-pressed": "var(--rssb-bg-action-pressed)",
      "primary-hover": "var(--rssb-bg-primary-hover)",
      "primary-pressed": "var(--rssb-bg-primary-pressed)",
      "primary-disabled": "var(--rssb-bg-primary-disabled)",
      "primary-subtle": "var(--rssb-bg-primary-subtle)",
      "primary-subtle-pressed": "var(--rssb-bg-primary-subtle-pressed)",
      "brand-accent": "var(--rssb-bg-brand-accent)",
      "on-brand-hover": "var(--rssb-bg-on-brand-hover)",
      "on-brand-pressed": "var(--rssb-bg-on-brand-pressed)",
      "error": "var(--rssb-bg-error)",
      "error-hover": "var(--rssb-bg-error-hover)",
      "error-pressed": "var(--rssb-bg-error-pressed)",
      "error-disabled": "var(--rssb-bg-error-disabled)",
      "error-subtle": "var(--rssb-bg-error-subtle)",
      "error-subtle-pressed": "var(--rssb-bg-error-subtle-pressed)",
      "warning-subtle": "var(--rssb-bg-warning-subtle)",
      "warning": "var(--rssb-bg-warning)",
      "success": "var(--rssb-bg-success)",
      "success-strong": "var(--rssb-bg-success-strong)",
      "warning-strong": "var(--rssb-bg-warning-strong)",
      "neutral-strong": "var(--rssb-bg-neutral-strong)",
      "success-subtle": "var(--rssb-bg-success-subtle)",
      "info-subtle": "var(--rssb-bg-info-subtle)",
      "scrim": "var(--rssb-bg-scrim)",
      "avatar": "var(--rssb-bg-avatar)",
      "qr": "var(--rssb-bg-qr)",
      "progress": "var(--rssb-bg-progress)",
      "chart-1": "var(--rssb-bg-chart-1)",
      "chart-2": "var(--rssb-bg-chart-2)",
      "chart-3": "var(--rssb-bg-chart-3)",
      "chart-4": "var(--rssb-bg-chart-4)",
      "chart-5": "var(--rssb-bg-chart-5)",
      "chart-6": "var(--rssb-bg-chart-6)",
      "chart-7": "var(--rssb-bg-chart-7)",
      "chart-8": "var(--rssb-bg-chart-8)",
      "chart-sequential-1": "var(--rssb-bg-chart-sequential-1)",
      "chart-sequential-2": "var(--rssb-bg-chart-sequential-2)",
      "chart-sequential-3": "var(--rssb-bg-chart-sequential-3)",
      "chart-sequential-4": "var(--rssb-bg-chart-sequential-4)",
      "chart-sequential-5": "var(--rssb-bg-chart-sequential-5)",
      "chart-success": "var(--rssb-bg-chart-success)",
      "chart-warning": "var(--rssb-bg-chart-warning)",
      "chart-error": "var(--rssb-bg-chart-error)",
      "chart-neutral": "var(--rssb-bg-chart-neutral)",
      "sms-android-screen": "var(--rssb-bg-sms-android-screen)",
      "sms-android-bubble": "var(--rssb-bg-sms-android-bubble)",
      "sms-android-field": "var(--rssb-bg-sms-android-field)",
      "sms-ios-screen": "var(--rssb-bg-sms-ios-screen)",
      "sms-ios-bubble": "var(--rssb-bg-sms-ios-bubble)"
    },
    "textColor": {
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "primary": "var(--rssb-text-primary)",
      "secondary": "var(--rssb-text-secondary)",
      "muted": "var(--rssb-text-muted)",
      "disabled": "var(--rssb-text-disabled)",
      "on-primary": "var(--rssb-text-on-primary)",
      "on-primary-disabled": "var(--rssb-text-on-primary-disabled)",
      "on-brand-disabled": "var(--rssb-text-on-brand-disabled)",
      "on-error": "var(--rssb-text-on-error)",
      "on-error-disabled": "var(--rssb-text-on-error-disabled)",
      "on-secondary": "var(--rssb-text-on-secondary)",
      "on-secondary-hover": "var(--rssb-text-on-secondary-hover)",
      "link": "var(--rssb-text-link)",
      "link-hover": "var(--rssb-text-link-hover)",
      "link-disabled": "var(--rssb-text-link-disabled)",
      "neutral-disabled": "var(--rssb-text-neutral-disabled)",
      "error": "var(--rssb-text-error)",
      "error-pressed": "var(--rssb-text-error-pressed)",
      "error-disabled": "var(--rssb-text-error-disabled)",
      "warning": "var(--rssb-text-warning)",
      "success": "var(--rssb-text-success)",
      "info": "var(--rssb-text-info)",
      "on-guide": "var(--rssb-text-on-guide)",
      "on-guide-muted": "var(--rssb-text-on-guide-muted)",
      "on-warning": "var(--rssb-text-on-warning)",
      "on-success": "var(--rssb-text-on-success)",
      "avatar": "var(--rssb-text-avatar)",
      "on-avatar": "var(--rssb-text-on-avatar)",
      "qr": "var(--rssb-text-qr)",
      "sms-android-bubble": "var(--rssb-text-sms-android-bubble)",
      "sms-android-link": "var(--rssb-text-sms-android-link)",
      "sms-ios-bubble": "var(--rssb-text-sms-ios-bubble)",
      "sms-ios-link": "var(--rssb-text-sms-ios-link)",
      "sms-meta": "var(--rssb-text-sms-meta)",
      "sms-ios-meta": "var(--rssb-text-sms-ios-meta)",
      "sms-name": "var(--rssb-text-sms-name)",
      "icon-default": "var(--rssb-icon-default)",
      "icon-strong": "var(--rssb-icon-strong)",
      "icon-brand": "var(--rssb-icon-brand)",
      "icon-disabled": "var(--rssb-icon-disabled)"
    },
    "borderColor": {
      "DEFAULT": "var(--rssb-border-default)",
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "guide": "var(--rssb-border-guide)",
      "guide-beam": "var(--rssb-border-guide-beam)",
      "guide-light": "var(--rssb-border-guide-light)",
      "guide-divider": "var(--rssb-border-guide-divider)",
      "default": "var(--rssb-border-default)",
      "strong": "var(--rssb-border-strong)",
      "focus": "var(--rssb-border-focus)",
      "focus-error": "var(--rssb-border-focus-error)",
      "focus-inverse": "var(--rssb-border-focus-inverse)",
      "rim": "var(--rssb-border-rim)",
      "action": "var(--rssb-border-action)",
      "action-edge": "var(--rssb-border-action-edge)",
      "on-brand-edge": "var(--rssb-border-on-brand-edge)",
      "flag-ring": "var(--rssb-border-flag-ring)",
      "sms-ios-field": "var(--rssb-border-sms-ios-field)",
      "primary": "var(--rssb-border-primary)",
      "selected": "var(--rssb-border-selected)",
      "error": "var(--rssb-border-error)",
      "warning": "var(--rssb-border-warning)",
      "success": "var(--rssb-border-success)",
      "info": "var(--rssb-border-info)",
      "error-disabled": "var(--rssb-border-error-disabled)",
      "strong-disabled": "var(--rssb-border-strong-disabled)",
      "soft": "var(--rssb-border-soft)",
      "soft-disabled": "var(--rssb-border-soft-disabled)",
      "error-soft": "var(--rssb-border-error-soft)",
      "selection-on": "var(--rssb-border-selection-on)",
      "selection-on-disabled": "var(--rssb-border-selection-on-disabled)"
    },
    "divideColor": {
      "DEFAULT": "var(--rssb-border-default)",
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "guide": "var(--rssb-border-guide)",
      "guide-beam": "var(--rssb-border-guide-beam)",
      "guide-light": "var(--rssb-border-guide-light)",
      "guide-divider": "var(--rssb-border-guide-divider)",
      "default": "var(--rssb-border-default)",
      "strong": "var(--rssb-border-strong)",
      "focus": "var(--rssb-border-focus)",
      "focus-error": "var(--rssb-border-focus-error)",
      "focus-inverse": "var(--rssb-border-focus-inverse)",
      "rim": "var(--rssb-border-rim)",
      "action": "var(--rssb-border-action)",
      "action-edge": "var(--rssb-border-action-edge)",
      "on-brand-edge": "var(--rssb-border-on-brand-edge)",
      "flag-ring": "var(--rssb-border-flag-ring)",
      "sms-ios-field": "var(--rssb-border-sms-ios-field)",
      "primary": "var(--rssb-border-primary)",
      "selected": "var(--rssb-border-selected)",
      "error": "var(--rssb-border-error)",
      "warning": "var(--rssb-border-warning)",
      "success": "var(--rssb-border-success)",
      "info": "var(--rssb-border-info)",
      "error-disabled": "var(--rssb-border-error-disabled)",
      "strong-disabled": "var(--rssb-border-strong-disabled)",
      "soft": "var(--rssb-border-soft)",
      "soft-disabled": "var(--rssb-border-soft-disabled)",
      "error-soft": "var(--rssb-border-error-soft)",
      "selection-on": "var(--rssb-border-selection-on)",
      "selection-on-disabled": "var(--rssb-border-selection-on-disabled)"
    },
    "outlineColor": {
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "guide": "var(--rssb-border-guide)",
      "guide-beam": "var(--rssb-border-guide-beam)",
      "guide-light": "var(--rssb-border-guide-light)",
      "guide-divider": "var(--rssb-border-guide-divider)",
      "default": "var(--rssb-border-default)",
      "strong": "var(--rssb-border-strong)",
      "focus": "var(--rssb-border-focus)",
      "focus-error": "var(--rssb-border-focus-error)",
      "focus-inverse": "var(--rssb-border-focus-inverse)",
      "rim": "var(--rssb-border-rim)",
      "action": "var(--rssb-border-action)",
      "action-edge": "var(--rssb-border-action-edge)",
      "on-brand-edge": "var(--rssb-border-on-brand-edge)",
      "flag-ring": "var(--rssb-border-flag-ring)",
      "sms-ios-field": "var(--rssb-border-sms-ios-field)",
      "primary": "var(--rssb-border-primary)",
      "selected": "var(--rssb-border-selected)",
      "error": "var(--rssb-border-error)",
      "warning": "var(--rssb-border-warning)",
      "success": "var(--rssb-border-success)",
      "info": "var(--rssb-border-info)",
      "error-disabled": "var(--rssb-border-error-disabled)",
      "strong-disabled": "var(--rssb-border-strong-disabled)",
      "soft": "var(--rssb-border-soft)",
      "soft-disabled": "var(--rssb-border-soft-disabled)",
      "error-soft": "var(--rssb-border-error-soft)",
      "selection-on": "var(--rssb-border-selection-on)",
      "selection-on-disabled": "var(--rssb-border-selection-on-disabled)"
    },
    "ringColor": {
      "DEFAULT": "var(--rssb-border-focus)",
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "guide": "var(--rssb-border-guide)",
      "guide-beam": "var(--rssb-border-guide-beam)",
      "guide-light": "var(--rssb-border-guide-light)",
      "guide-divider": "var(--rssb-border-guide-divider)",
      "default": "var(--rssb-border-default)",
      "strong": "var(--rssb-border-strong)",
      "focus": "var(--rssb-border-focus)",
      "focus-error": "var(--rssb-border-focus-error)",
      "focus-inverse": "var(--rssb-border-focus-inverse)",
      "rim": "var(--rssb-border-rim)",
      "action": "var(--rssb-border-action)",
      "action-edge": "var(--rssb-border-action-edge)",
      "on-brand-edge": "var(--rssb-border-on-brand-edge)",
      "flag-ring": "var(--rssb-border-flag-ring)",
      "sms-ios-field": "var(--rssb-border-sms-ios-field)",
      "primary": "var(--rssb-border-primary)",
      "selected": "var(--rssb-border-selected)",
      "error": "var(--rssb-border-error)",
      "warning": "var(--rssb-border-warning)",
      "success": "var(--rssb-border-success)",
      "info": "var(--rssb-border-info)",
      "error-disabled": "var(--rssb-border-error-disabled)",
      "strong-disabled": "var(--rssb-border-strong-disabled)",
      "soft": "var(--rssb-border-soft)",
      "soft-disabled": "var(--rssb-border-soft-disabled)",
      "error-soft": "var(--rssb-border-error-soft)",
      "selection-on": "var(--rssb-border-selection-on)",
      "selection-on-disabled": "var(--rssb-border-selection-on-disabled)"
    },
    "ringOffsetColor": {
      "DEFAULT": "var(--rssb-bg-page)",
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "page": "var(--rssb-bg-page)",
      "surface": "var(--rssb-bg-surface)",
      "raised": "var(--rssb-bg-raised)",
      "guide": "var(--rssb-bg-guide)",
      "guide-pill": "var(--rssb-bg-guide-pill)",
      "guide-row-hover": "var(--rssb-bg-guide-row-hover)",
      "guide-raised-hover": "var(--rssb-bg-guide-raised-hover)",
      "guide-dot": "var(--rssb-bg-guide-dot)",
      "subtle": "var(--rssb-bg-subtle)",
      "canvas": "var(--rssb-bg-canvas)",
      "muted": "var(--rssb-bg-muted)",
      "muted-hover": "var(--rssb-bg-muted-hover)",
      "secondary": "var(--rssb-bg-secondary)",
      "secondary-hover": "var(--rssb-bg-secondary-hover)",
      "secondary-disabled": "var(--rssb-bg-secondary-disabled)",
      "primary": "var(--rssb-bg-primary)",
      "action-hover": "var(--rssb-bg-action-hover)",
      "action-pressed": "var(--rssb-bg-action-pressed)",
      "primary-hover": "var(--rssb-bg-primary-hover)",
      "primary-pressed": "var(--rssb-bg-primary-pressed)",
      "primary-disabled": "var(--rssb-bg-primary-disabled)",
      "primary-subtle": "var(--rssb-bg-primary-subtle)",
      "primary-subtle-pressed": "var(--rssb-bg-primary-subtle-pressed)",
      "brand-accent": "var(--rssb-bg-brand-accent)",
      "on-brand-hover": "var(--rssb-bg-on-brand-hover)",
      "on-brand-pressed": "var(--rssb-bg-on-brand-pressed)",
      "error": "var(--rssb-bg-error)",
      "error-hover": "var(--rssb-bg-error-hover)",
      "error-pressed": "var(--rssb-bg-error-pressed)",
      "error-disabled": "var(--rssb-bg-error-disabled)",
      "error-subtle": "var(--rssb-bg-error-subtle)",
      "error-subtle-pressed": "var(--rssb-bg-error-subtle-pressed)",
      "warning-subtle": "var(--rssb-bg-warning-subtle)",
      "warning": "var(--rssb-bg-warning)",
      "success": "var(--rssb-bg-success)",
      "success-strong": "var(--rssb-bg-success-strong)",
      "warning-strong": "var(--rssb-bg-warning-strong)",
      "neutral-strong": "var(--rssb-bg-neutral-strong)",
      "success-subtle": "var(--rssb-bg-success-subtle)",
      "info-subtle": "var(--rssb-bg-info-subtle)",
      "scrim": "var(--rssb-bg-scrim)",
      "avatar": "var(--rssb-bg-avatar)",
      "qr": "var(--rssb-bg-qr)",
      "progress": "var(--rssb-bg-progress)",
      "chart-1": "var(--rssb-bg-chart-1)",
      "chart-2": "var(--rssb-bg-chart-2)",
      "chart-3": "var(--rssb-bg-chart-3)",
      "chart-4": "var(--rssb-bg-chart-4)",
      "chart-5": "var(--rssb-bg-chart-5)",
      "chart-6": "var(--rssb-bg-chart-6)",
      "chart-7": "var(--rssb-bg-chart-7)",
      "chart-8": "var(--rssb-bg-chart-8)",
      "chart-sequential-1": "var(--rssb-bg-chart-sequential-1)",
      "chart-sequential-2": "var(--rssb-bg-chart-sequential-2)",
      "chart-sequential-3": "var(--rssb-bg-chart-sequential-3)",
      "chart-sequential-4": "var(--rssb-bg-chart-sequential-4)",
      "chart-sequential-5": "var(--rssb-bg-chart-sequential-5)",
      "chart-success": "var(--rssb-bg-chart-success)",
      "chart-warning": "var(--rssb-bg-chart-warning)",
      "chart-error": "var(--rssb-bg-chart-error)",
      "chart-neutral": "var(--rssb-bg-chart-neutral)",
      "sms-android-screen": "var(--rssb-bg-sms-android-screen)",
      "sms-android-bubble": "var(--rssb-bg-sms-android-bubble)",
      "sms-android-field": "var(--rssb-bg-sms-android-field)",
      "sms-ios-screen": "var(--rssb-bg-sms-ios-screen)",
      "sms-ios-bubble": "var(--rssb-bg-sms-ios-bubble)"
    },
    "placeholderColor": {
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "primary": "var(--rssb-text-primary)",
      "secondary": "var(--rssb-text-secondary)",
      "muted": "var(--rssb-text-muted)",
      "disabled": "var(--rssb-text-disabled)",
      "on-primary": "var(--rssb-text-on-primary)",
      "on-primary-disabled": "var(--rssb-text-on-primary-disabled)",
      "on-brand-disabled": "var(--rssb-text-on-brand-disabled)",
      "on-error": "var(--rssb-text-on-error)",
      "on-error-disabled": "var(--rssb-text-on-error-disabled)",
      "on-secondary": "var(--rssb-text-on-secondary)",
      "on-secondary-hover": "var(--rssb-text-on-secondary-hover)",
      "link": "var(--rssb-text-link)",
      "link-hover": "var(--rssb-text-link-hover)",
      "link-disabled": "var(--rssb-text-link-disabled)",
      "neutral-disabled": "var(--rssb-text-neutral-disabled)",
      "error": "var(--rssb-text-error)",
      "error-pressed": "var(--rssb-text-error-pressed)",
      "error-disabled": "var(--rssb-text-error-disabled)",
      "warning": "var(--rssb-text-warning)",
      "success": "var(--rssb-text-success)",
      "info": "var(--rssb-text-info)",
      "on-guide": "var(--rssb-text-on-guide)",
      "on-guide-muted": "var(--rssb-text-on-guide-muted)",
      "on-warning": "var(--rssb-text-on-warning)",
      "on-success": "var(--rssb-text-on-success)",
      "avatar": "var(--rssb-text-avatar)",
      "on-avatar": "var(--rssb-text-on-avatar)",
      "qr": "var(--rssb-text-qr)",
      "sms-android-bubble": "var(--rssb-text-sms-android-bubble)",
      "sms-android-link": "var(--rssb-text-sms-android-link)",
      "sms-ios-bubble": "var(--rssb-text-sms-ios-bubble)",
      "sms-ios-link": "var(--rssb-text-sms-ios-link)",
      "sms-meta": "var(--rssb-text-sms-meta)",
      "sms-ios-meta": "var(--rssb-text-sms-ios-meta)",
      "sms-name": "var(--rssb-text-sms-name)"
    },
    "fill": {
      "none": "none",
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "icon-default": "var(--rssb-icon-default)",
      "icon-strong": "var(--rssb-icon-strong)",
      "icon-brand": "var(--rssb-icon-brand)",
      "icon-disabled": "var(--rssb-icon-disabled)"
    },
    "stroke": {
      "none": "none",
      "transparent": "transparent",
      "current": "currentColor",
      "inherit": "inherit",
      "icon-default": "var(--rssb-icon-default)",
      "icon-strong": "var(--rssb-icon-strong)",
      "icon-brand": "var(--rssb-icon-brand)",
      "icon-disabled": "var(--rssb-icon-disabled)"
    },
    "spacing": {
      "0": "var(--rssb-space-0)",
      "2": "var(--rssb-space-2)",
      "4": "var(--rssb-space-4)",
      "8": "var(--rssb-space-8)",
      "12": "var(--rssb-space-12)",
      "16": "var(--rssb-space-16)",
      "24": "var(--rssb-space-24)",
      "32": "var(--rssb-space-32)",
      "40": "var(--rssb-space-40)",
      "48": "var(--rssb-space-48)",
      "64": "var(--rssb-space-64)"
    },
    "borderRadius": {
      "none": "0",
      "sm": "var(--rssb-radius-sm)",
      "md": "var(--rssb-radius-md)",
      "lg": "var(--rssb-radius-lg)",
      "xl": "var(--rssb-radius-xl)",
      "full": "var(--rssb-radius-full)",
      "button-radius": "var(--rssb-button-radius)",
      "sms-preview-phone-radius": "var(--rssb-sms-preview-phone-radius)"
    },
    "boxShadow": {
      "none": "none",
      "control": "var(--rssb-shadow-control)",
      "subtle": "var(--rssb-shadow-subtle)",
      "float": "var(--rssb-shadow-float)",
      "brand-underline": "var(--rssb-shadow-brand-underline)",
      "action-rest": "var(--rssb-shadow-action-rest)",
      "on-brand-rest": "var(--rssb-shadow-on-brand-rest)",
      "action": "var(--rssb-shadow-action)",
      "guide-beam-glow": "var(--rssb-shadow-guide-beam-glow)",
      "guide-beam-aura": "var(--rssb-shadow-guide-beam-aura)",
      "guide-beam-halo": "var(--rssb-shadow-guide-beam-halo)",
      "focus-ring": "var(--rssb-shadow-focus-ring)"
    },
    "backgroundImage": {
      "none": "none",
      "gradient-brand": "var(--rssb-gradient-brand)",
      "gradient-brand-deep": "var(--rssb-gradient-brand-deep)",
      "gradient-action": "var(--rssb-gradient-action)",
      "gradient-wash": "var(--rssb-gradient-wash)",
      "gradient-modal-wash": "var(--rssb-gradient-modal-wash)",
      "gradient-modal-wash-error": "var(--rssb-gradient-modal-wash-error)",
      "gradient-modal-wash-warning": "var(--rssb-gradient-modal-wash-warning)",
      "gradient-guide": "var(--rssb-gradient-guide)",
      "gradient-guide-raised": "var(--rssb-gradient-guide-raised)",
      "gradient-avatar-blue": "var(--rssb-gradient-avatar-blue)",
      "gradient-avatar-coral": "var(--rssb-gradient-avatar-coral)",
      "gradient-avatar-pink": "var(--rssb-gradient-avatar-pink)",
      "gradient-avatar-teal": "var(--rssb-gradient-avatar-teal)",
      "gradient-avatar-violet": "var(--rssb-gradient-avatar-violet)",
      "gradient-avatar-amber": "var(--rssb-gradient-avatar-amber)",
      "gradient-avatar-rose": "var(--rssb-gradient-avatar-rose)",
      "gradient-avatar-green": "var(--rssb-gradient-avatar-green)"
    },
    "backdropBlur": {
      "none": "0",
      "scrim": "var(--rssb-scrim-blur)"
    },
    "gradientColorStops": {},
    "fontFamily": {
      "sans": "var(--rssb-font-sans)",
      "mono": "var(--rssb-font-mono)",
      "monogram": "var(--rssb-font-monogram)"
    },
    "fontSize": {
      "display-1": [
        "var(--rssb-type-display-1-size)",
        {
          "lineHeight": "var(--rssb-type-display-1-line-height)",
          "fontWeight": "var(--rssb-type-display-1-weight)"
        }
      ],
      "display-2": [
        "var(--rssb-type-display-2-size)",
        {
          "lineHeight": "var(--rssb-type-display-2-line-height)",
          "fontWeight": "var(--rssb-type-display-2-weight)"
        }
      ],
      "heading-1": [
        "var(--rssb-type-heading-1-size)",
        {
          "lineHeight": "var(--rssb-type-heading-1-line-height)",
          "fontWeight": "var(--rssb-type-heading-1-weight)"
        }
      ],
      "heading-2": [
        "var(--rssb-type-heading-2-size)",
        {
          "lineHeight": "var(--rssb-type-heading-2-line-height)",
          "fontWeight": "var(--rssb-type-heading-2-weight)"
        }
      ],
      "heading-3": [
        "var(--rssb-type-heading-3-size)",
        {
          "lineHeight": "var(--rssb-type-heading-3-line-height)",
          "fontWeight": "var(--rssb-type-heading-3-weight)"
        }
      ],
      "heading-4": [
        "var(--rssb-type-heading-4-size)",
        {
          "lineHeight": "var(--rssb-type-heading-4-line-height)",
          "fontWeight": "var(--rssb-type-heading-4-weight)"
        }
      ],
      "hero-bold": [
        "var(--rssb-type-hero-bold-size)",
        {
          "lineHeight": "var(--rssb-type-hero-bold-line-height)",
          "fontWeight": "var(--rssb-type-hero-bold-weight)"
        }
      ],
      "hero-standard": [
        "var(--rssb-type-hero-standard-size)",
        {
          "lineHeight": "var(--rssb-type-hero-standard-line-height)",
          "fontWeight": "var(--rssb-type-hero-standard-weight)"
        }
      ],
      "feature-bold": [
        "var(--rssb-type-feature-bold-size)",
        {
          "lineHeight": "var(--rssb-type-feature-bold-line-height)",
          "fontWeight": "var(--rssb-type-feature-bold-weight)"
        }
      ],
      "feature-standard": [
        "var(--rssb-type-feature-standard-size)",
        {
          "lineHeight": "var(--rssb-type-feature-standard-line-height)",
          "fontWeight": "var(--rssb-type-feature-standard-weight)"
        }
      ],
      "highlight-medium": [
        "var(--rssb-type-highlight-medium-size)",
        {
          "lineHeight": "var(--rssb-type-highlight-medium-line-height)",
          "fontWeight": "var(--rssb-type-highlight-medium-weight)"
        }
      ],
      "content-bold": [
        "var(--rssb-type-content-bold-size)",
        {
          "lineHeight": "var(--rssb-type-content-bold-line-height)",
          "fontWeight": "var(--rssb-type-content-bold-weight)"
        }
      ],
      "content-accent": [
        "var(--rssb-type-content-accent-size)",
        {
          "lineHeight": "var(--rssb-type-content-accent-line-height)",
          "fontWeight": "var(--rssb-type-content-accent-weight)"
        }
      ],
      "content-regular": [
        "var(--rssb-type-content-regular-size)",
        {
          "lineHeight": "var(--rssb-type-content-regular-line-height)",
          "fontWeight": "var(--rssb-type-content-regular-weight)"
        }
      ],
      "caption-bold": [
        "var(--rssb-type-caption-bold-size)",
        {
          "lineHeight": "var(--rssb-type-caption-bold-line-height)",
          "fontWeight": "var(--rssb-type-caption-bold-weight)"
        }
      ],
      "caption-medium": [
        "var(--rssb-type-caption-medium-size)",
        {
          "lineHeight": "var(--rssb-type-caption-medium-line-height)",
          "fontWeight": "var(--rssb-type-caption-medium-weight)"
        }
      ],
      "caption-regular": [
        "var(--rssb-type-caption-regular-size)",
        {
          "lineHeight": "var(--rssb-type-caption-regular-line-height)",
          "fontWeight": "var(--rssb-type-caption-regular-weight)"
        }
      ],
      "label-xs": [
        "var(--rssb-type-label-xs-size)",
        {
          "lineHeight": "var(--rssb-type-label-xs-line-height)",
          "fontWeight": "var(--rssb-type-label-xs-weight)"
        }
      ],
      "label-sm": [
        "var(--rssb-type-label-sm-size)",
        {
          "lineHeight": "var(--rssb-type-label-sm-line-height)",
          "fontWeight": "var(--rssb-type-label-sm-weight)"
        }
      ],
      "button-sm-label": [
        "var(--rssb-type-button-sm-label-size)",
        {
          "lineHeight": "var(--rssb-type-button-sm-label-line-height)",
          "fontWeight": "var(--rssb-type-button-sm-label-weight)"
        }
      ],
      "button-md-label": [
        "var(--rssb-type-button-md-label-size)",
        {
          "lineHeight": "var(--rssb-type-button-md-label-line-height)",
          "fontWeight": "var(--rssb-type-button-md-label-weight)"
        }
      ],
      "button-lg-label": [
        "var(--rssb-type-button-lg-label-size)",
        {
          "lineHeight": "var(--rssb-type-button-lg-label-line-height)",
          "fontWeight": "var(--rssb-type-button-lg-label-weight)"
        }
      ]
    },
    "fontWeight": {},
    "lineHeight": {},
    "letterSpacing": {},
    "borderWidth": {
      "0": "0",
      "DEFAULT": "var(--rssb-border-width)"
    },
    "ringWidth": {
      "0": "0",
      "DEFAULT": "var(--rssb-border-width)"
    },
    "ringOffsetWidth": {
      "0": "0"
    },
    "outlineWidth": {
      "0": "0"
    },
    "outlineOffset": {
      "0": "0"
    },
    "transitionDuration": {
      "fast": "var(--rssb-duration-fast)",
      "guide-gather": "var(--rssb-duration-guide-gather)",
      "guide-open": "var(--rssb-duration-guide-open)",
      "guide-fold": "var(--rssb-duration-guide-fold)",
      "guide-leap": "var(--rssb-duration-guide-leap)",
      "guide-settle": "var(--rssb-duration-guide-settle)"
    },
    "transitionTimingFunction": {
      "linear": "linear",
      "standard": "var(--rssb-ease-standard)",
      "guide-leap": "var(--rssb-ease-guide-leap)",
      "guide-open": "var(--rssb-ease-guide-open)",
      "guide-settle": "var(--rssb-ease-guide-settle)"
    },
    "zIndex": {
      "0": "0",
      "auto": "auto",
      "sticky": "var(--rssb-z-sticky)",
      "overlay": "var(--rssb-z-overlay)",
      "popover": "var(--rssb-z-popover)",
      "toast": "var(--rssb-z-toast)"
    },
    "extend": {
      "height": {
        "control-sm-height": "var(--rssb-control-sm-height)",
        "control-md-height": "var(--rssb-control-md-height)",
        "control-lg-height": "var(--rssb-control-lg-height)",
        "button-sm-height": "var(--rssb-button-sm-height)",
        "button-md-height": "var(--rssb-button-md-height)",
        "button-lg-height": "var(--rssb-button-lg-height)",
        "button-sm-icon": "var(--rssb-button-sm-icon)",
        "button-md-icon": "var(--rssb-button-md-icon)",
        "button-lg-icon": "var(--rssb-button-lg-icon)",
        "icon-16": "var(--rssb-icon-16)",
        "icon-20": "var(--rssb-icon-20)",
        "icon-24": "var(--rssb-icon-24)",
        "selection-sm-size": "var(--rssb-selection-sm-size)",
        "selection-md-size": "var(--rssb-selection-md-size)",
        "switch-sm-height": "var(--rssb-switch-sm-height)",
        "switch-md-height": "var(--rssb-switch-md-height)",
        "avatar-16": "var(--rssb-avatar-16)",
        "avatar-24": "var(--rssb-avatar-24)",
        "avatar-32": "var(--rssb-avatar-32)",
        "avatar-40": "var(--rssb-avatar-40)",
        "avatar-48": "var(--rssb-avatar-48)",
        "avatar-64": "var(--rssb-avatar-64)",
        "empty-state-media": "var(--rssb-empty-state-media)",
        "empty-state-media-sm": "var(--rssb-empty-state-media-sm)",
        "sms-preview-phone-min-height": "var(--rssb-sms-preview-phone-min-height)",
        "table-row-comfortable-height": "var(--rssb-table-row-comfortable-height)",
        "table-row-compact-height": "var(--rssb-table-row-compact-height)",
        "progress-sm-height": "var(--rssb-progress-sm-height)",
        "progress-md-height": "var(--rssb-progress-md-height)",
        "progress-circle-sm-size": "var(--rssb-progress-circle-sm-size)",
        "progress-circle-md-size": "var(--rssb-progress-circle-md-size)",
        "progress-circle-lg-size": "var(--rssb-progress-circle-lg-size)",
        "chart-sm-height": "var(--rssb-chart-sm-height)",
        "chart-md-height": "var(--rssb-chart-md-height)",
        "chart-lg-height": "var(--rssb-chart-lg-height)",
        "logo-height": "var(--rssb-logo-height)"
      },
      "minHeight": {
        "control-sm-height": "var(--rssb-control-sm-height)",
        "control-md-height": "var(--rssb-control-md-height)",
        "control-lg-height": "var(--rssb-control-lg-height)",
        "button-sm-height": "var(--rssb-button-sm-height)",
        "button-md-height": "var(--rssb-button-md-height)",
        "button-lg-height": "var(--rssb-button-lg-height)",
        "switch-sm-height": "var(--rssb-switch-sm-height)",
        "switch-md-height": "var(--rssb-switch-md-height)",
        "sms-preview-phone-min-height": "var(--rssb-sms-preview-phone-min-height)",
        "table-row-comfortable-height": "var(--rssb-table-row-comfortable-height)",
        "table-row-compact-height": "var(--rssb-table-row-compact-height)",
        "progress-sm-height": "var(--rssb-progress-sm-height)",
        "progress-md-height": "var(--rssb-progress-md-height)",
        "chart-sm-height": "var(--rssb-chart-sm-height)",
        "chart-md-height": "var(--rssb-chart-md-height)",
        "chart-lg-height": "var(--rssb-chart-lg-height)",
        "logo-height": "var(--rssb-logo-height)"
      },
      "maxHeight": {
        "menu-max-height": "var(--rssb-menu-max-height)",
        "dialog-max-height": "var(--rssb-dialog-max-height)"
      },
      "width": {
        "control-sm-height": "var(--rssb-control-sm-height)",
        "control-md-height": "var(--rssb-control-md-height)",
        "control-lg-height": "var(--rssb-control-lg-height)",
        "button-sm-height": "var(--rssb-button-sm-height)",
        "button-md-height": "var(--rssb-button-md-height)",
        "button-lg-height": "var(--rssb-button-lg-height)",
        "button-sm-icon": "var(--rssb-button-sm-icon)",
        "button-md-icon": "var(--rssb-button-md-icon)",
        "button-lg-icon": "var(--rssb-button-lg-icon)",
        "icon-16": "var(--rssb-icon-16)",
        "icon-20": "var(--rssb-icon-20)",
        "icon-24": "var(--rssb-icon-24)",
        "selection-sm-size": "var(--rssb-selection-sm-size)",
        "selection-md-size": "var(--rssb-selection-md-size)",
        "switch-sm-width": "var(--rssb-switch-sm-width)",
        "switch-sm-height": "var(--rssb-switch-sm-height)",
        "switch-md-width": "var(--rssb-switch-md-width)",
        "switch-md-height": "var(--rssb-switch-md-height)",
        "avatar-16": "var(--rssb-avatar-16)",
        "avatar-24": "var(--rssb-avatar-24)",
        "avatar-32": "var(--rssb-avatar-32)",
        "avatar-40": "var(--rssb-avatar-40)",
        "avatar-48": "var(--rssb-avatar-48)",
        "avatar-64": "var(--rssb-avatar-64)",
        "empty-state-media": "var(--rssb-empty-state-media)",
        "empty-state-media-sm": "var(--rssb-empty-state-media-sm)",
        "dialog-sm-width": "var(--rssb-dialog-sm-width)",
        "dialog-md-width": "var(--rssb-dialog-md-width)",
        "dialog-lg-width": "var(--rssb-dialog-lg-width)",
        "dialog-xl-width": "var(--rssb-dialog-xl-width)",
        "drawer-sm-width": "var(--rssb-drawer-sm-width)",
        "drawer-md-width": "var(--rssb-drawer-md-width)",
        "drawer-lg-width": "var(--rssb-drawer-lg-width)",
        "email-preview-phone-width": "var(--rssb-email-preview-phone-width)",
        "email-preview-desktop-width": "var(--rssb-email-preview-desktop-width)",
        "sms-preview-phone-width": "var(--rssb-sms-preview-phone-width)",
        "sms-preview-phone-min-height": "var(--rssb-sms-preview-phone-min-height)",
        "table-row-comfortable-height": "var(--rssb-table-row-comfortable-height)",
        "table-row-compact-height": "var(--rssb-table-row-compact-height)",
        "sidenav-width": "var(--rssb-sidenav-width)",
        "sidenav-collapsed-width": "var(--rssb-sidenav-collapsed-width)",
        "progress-sm-height": "var(--rssb-progress-sm-height)",
        "progress-md-height": "var(--rssb-progress-md-height)",
        "progress-circle-sm-size": "var(--rssb-progress-circle-sm-size)",
        "progress-circle-md-size": "var(--rssb-progress-circle-md-size)",
        "progress-circle-lg-size": "var(--rssb-progress-circle-lg-size)",
        "chart-sm-height": "var(--rssb-chart-sm-height)",
        "chart-md-height": "var(--rssb-chart-md-height)",
        "chart-lg-height": "var(--rssb-chart-lg-height)",
        "logo-height": "var(--rssb-logo-height)"
      },
      "minWidth": {
        "control-sm-height": "var(--rssb-control-sm-height)",
        "control-md-height": "var(--rssb-control-md-height)",
        "control-lg-height": "var(--rssb-control-lg-height)",
        "button-sm-height": "var(--rssb-button-sm-height)",
        "button-md-height": "var(--rssb-button-md-height)",
        "button-lg-height": "var(--rssb-button-lg-height)",
        "switch-sm-width": "var(--rssb-switch-sm-width)",
        "switch-sm-height": "var(--rssb-switch-sm-height)",
        "switch-md-width": "var(--rssb-switch-md-width)",
        "switch-md-height": "var(--rssb-switch-md-height)",
        "menu-min-width": "var(--rssb-menu-min-width)",
        "search-field-min-width": "var(--rssb-search-field-min-width)",
        "dialog-sm-width": "var(--rssb-dialog-sm-width)",
        "dialog-md-width": "var(--rssb-dialog-md-width)",
        "dialog-lg-width": "var(--rssb-dialog-lg-width)",
        "dialog-xl-width": "var(--rssb-dialog-xl-width)",
        "drawer-sm-width": "var(--rssb-drawer-sm-width)",
        "drawer-md-width": "var(--rssb-drawer-md-width)",
        "drawer-lg-width": "var(--rssb-drawer-lg-width)",
        "email-preview-phone-width": "var(--rssb-email-preview-phone-width)",
        "email-preview-desktop-width": "var(--rssb-email-preview-desktop-width)",
        "sms-preview-phone-width": "var(--rssb-sms-preview-phone-width)",
        "sms-preview-phone-min-height": "var(--rssb-sms-preview-phone-min-height)",
        "table-row-comfortable-height": "var(--rssb-table-row-comfortable-height)",
        "table-row-compact-height": "var(--rssb-table-row-compact-height)",
        "sidenav-width": "var(--rssb-sidenav-width)",
        "sidenav-collapsed-width": "var(--rssb-sidenav-collapsed-width)",
        "progress-sm-height": "var(--rssb-progress-sm-height)",
        "progress-md-height": "var(--rssb-progress-md-height)",
        "chart-sm-height": "var(--rssb-chart-sm-height)",
        "chart-md-height": "var(--rssb-chart-md-height)",
        "chart-lg-height": "var(--rssb-chart-lg-height)",
        "logo-height": "var(--rssb-logo-height)"
      },
      "maxWidth": {
        "switch-sm-width": "var(--rssb-switch-sm-width)",
        "switch-md-width": "var(--rssb-switch-md-width)",
        "menu-max-width": "var(--rssb-menu-max-width)",
        "top-bar-search-max-width": "var(--rssb-top-bar-search-max-width)",
        "measure-narrow": "var(--rssb-measure-narrow)",
        "dialog-sm-width": "var(--rssb-dialog-sm-width)",
        "dialog-md-width": "var(--rssb-dialog-md-width)",
        "dialog-lg-width": "var(--rssb-dialog-lg-width)",
        "dialog-xl-width": "var(--rssb-dialog-xl-width)",
        "drawer-sm-width": "var(--rssb-drawer-sm-width)",
        "drawer-md-width": "var(--rssb-drawer-md-width)",
        "drawer-lg-width": "var(--rssb-drawer-lg-width)",
        "email-preview-phone-width": "var(--rssb-email-preview-phone-width)",
        "email-preview-desktop-width": "var(--rssb-email-preview-desktop-width)",
        "sms-preview-phone-width": "var(--rssb-sms-preview-phone-width)",
        "sidenav-width": "var(--rssb-sidenav-width)",
        "sidenav-collapsed-width": "var(--rssb-sidenav-collapsed-width)"
      },
      "size": {
        "control-sm-height": "var(--rssb-control-sm-height)",
        "control-md-height": "var(--rssb-control-md-height)",
        "control-lg-height": "var(--rssb-control-lg-height)",
        "button-sm-height": "var(--rssb-button-sm-height)",
        "button-md-height": "var(--rssb-button-md-height)",
        "button-lg-height": "var(--rssb-button-lg-height)",
        "button-sm-icon": "var(--rssb-button-sm-icon)",
        "button-md-icon": "var(--rssb-button-md-icon)",
        "button-lg-icon": "var(--rssb-button-lg-icon)",
        "icon-16": "var(--rssb-icon-16)",
        "icon-20": "var(--rssb-icon-20)",
        "icon-24": "var(--rssb-icon-24)",
        "selection-sm-size": "var(--rssb-selection-sm-size)",
        "selection-md-size": "var(--rssb-selection-md-size)",
        "switch-sm-height": "var(--rssb-switch-sm-height)",
        "switch-md-height": "var(--rssb-switch-md-height)",
        "avatar-16": "var(--rssb-avatar-16)",
        "avatar-24": "var(--rssb-avatar-24)",
        "avatar-32": "var(--rssb-avatar-32)",
        "avatar-40": "var(--rssb-avatar-40)",
        "avatar-48": "var(--rssb-avatar-48)",
        "avatar-64": "var(--rssb-avatar-64)",
        "empty-state-media": "var(--rssb-empty-state-media)",
        "empty-state-media-sm": "var(--rssb-empty-state-media-sm)",
        "sms-preview-phone-min-height": "var(--rssb-sms-preview-phone-min-height)",
        "table-row-comfortable-height": "var(--rssb-table-row-comfortable-height)",
        "table-row-compact-height": "var(--rssb-table-row-compact-height)",
        "progress-sm-height": "var(--rssb-progress-sm-height)",
        "progress-md-height": "var(--rssb-progress-md-height)",
        "progress-circle-sm-size": "var(--rssb-progress-circle-sm-size)",
        "progress-circle-md-size": "var(--rssb-progress-circle-md-size)",
        "progress-circle-lg-size": "var(--rssb-progress-circle-lg-size)",
        "chart-sm-height": "var(--rssb-chart-sm-height)",
        "chart-md-height": "var(--rssb-chart-md-height)",
        "chart-lg-height": "var(--rssb-chart-lg-height)",
        "logo-height": "var(--rssb-logo-height)"
      },
      "padding": {
        "button-sm-padding-x": "var(--rssb-button-sm-padding-x)",
        "button-md-padding-x": "var(--rssb-button-md-padding-x)",
        "button-lg-padding-x": "var(--rssb-button-lg-padding-x)",
        "button-sm-padding-y": "var(--rssb-button-sm-padding-y)",
        "button-md-padding-y": "var(--rssb-button-md-padding-y)",
        "button-lg-padding-y": "var(--rssb-button-lg-padding-y)"
      },
      "gap": {
        "button-sm-gap": "var(--rssb-button-sm-gap)",
        "button-md-gap": "var(--rssb-button-md-gap)",
        "button-lg-gap": "var(--rssb-button-lg-gap)"
      },
      "strokeWidth": {
        "selection-mark-width": "var(--rssb-selection-mark-width)",
        "rim-width": "var(--rssb-rim-width)"
      },
      "borderWidth": {
        "selection-mark-width": "var(--rssb-selection-mark-width)",
        "rim-width": "var(--rssb-rim-width)"
      }
    }
  },
  plugins: [
    // focus-ring: the RSSB focus outline in one class (use as focus-visible:focus-ring).
    // focus-ring-error: the same ring in border-focus-error, for red actions only. It comes after
    // focus-ring in this one rule set, so "focus-visible:focus-ring focus-visible:focus-ring-error"
    // draws a red ring of the same width and offset whatever the class order.
    function rssbFocusRing({ addUtilities }) {
      addUtilities({
        ".focus-ring": {
          "outline-style": "solid",
          "outline-width": "var(--rssb-focus-ring-width)",
          "outline-offset": "var(--rssb-focus-ring-offset)",
          "outline-color": "var(--rssb-border-focus)",
        },
        ".focus-ring-error": {
          "outline-color": "var(--rssb-border-focus-error)",
        },
        ".focus-ring-inverse": {
          "outline-color": "var(--rssb-border-focus-inverse)",
        },
      });
    },
    // Corner smoothing (Figma "corner smoothing", the iOS look): rounded corners ease into the
    // straight edge instead of meeting it at a visible join. corner-shape is progressive: browsers
    // without it draw the same radius as a plain round corner. rounded-full stays a true circle.
    function rssbCornerSmoothing({ addUtilities }) {
      const smooth = { "@supports (corner-shape: superellipse(1.5))": { "corner-shape": "superellipse(1.5)" } };
      addUtilities(
        Object.fromEntries(
          ["sm","md","lg","xl","button-radius","sms-preview-phone-radius"].flatMap((k) =>
            ["", "-t", "-b", "-s", "-e", "-l", "-r"].map((side) => [`.rounded${side}-${k}`, smooth]),
          ),
        ),
      );
    },
  ],
};
