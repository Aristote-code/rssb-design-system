import type { Config } from "tailwindcss";
import rssb from "./registry/tailwind/rssb-preset.cjs";

/**
 * Docs site Tailwind config = the RSSB preset (registry/tailwind/rssb-preset.cjs, generated from
 * tokens.json: every product class such as bg-surface, p-16, rounded-lg, text-content-regular)
 * PLUS the docs chrome's own keys below (AlignUI-measured sidebar, code blocks, type ramp).
 *
 * The chrome only ADDS keys (theme.extend); it never redefines a preset key. assertNoCollision()
 * throws while the config loads if a chrome key would produce the same class as a preset key,
 * so a chrome value can never shadow an RSSB class. Where the chrome used the same value as an
 * RSSB token (spacing steps on the scale, bg-surface, rounded-xl, duration-fast ...) it uses the
 * preset class; where its value differs (radius 8/9/11) the key carries a docs- prefix
 * (rounded-docs-sm). lint:usage flags every chrome class in product code.
 */

/** Chrome colours: aliases into the RSSB tokens (app/tokens.css, scripts/chrome-map.mjs). */
const chromeColours: Record<string, string | Record<string, string>> = {
  bg: "var(--color-bg)",
  "bg-subtle": "var(--color-bg-subtle)",
  "bg-muted": "var(--color-bg-muted)",
  "surface-overlay": "var(--color-surface-overlay)",
  "text-strong": "var(--color-text-strong)",
  text: "var(--color-text)",
  "text-muted": "var(--color-text-muted)",
  "text-disabled": "var(--color-text-disabled)",
  icon: "var(--color-icon)",
  border: "var(--color-border)",
  "border-strong": "var(--color-border-strong)",
  accent: "var(--color-accent)",
  "accent-hover": "var(--color-accent-hover)",
  "accent-pressed": "var(--color-accent-pressed)",
  "accent-text": "var(--color-accent-text)",
  "accent-subtle": "var(--color-accent-subtle)",
  "accent-border": "var(--color-accent-border)",
  "on-accent": "var(--color-on-accent)",
  "inverse-bg": "var(--color-inverse-bg)",
  "inverse-bg-hover": "var(--color-inverse-bg-hover)",
  "inverse-bg-pressed": "var(--color-inverse-bg-pressed)",
  "inverse-text": "var(--color-inverse-text)",
  overlay: "var(--color-overlay)",
  "code-keyword": "var(--color-code-keyword)",
  "code-string": "var(--color-code-string)",
  "code-component": "var(--color-code-component)",
  "code-comment": "var(--color-code-comment)",
  "code-plain": "var(--color-code-plain)",
  "code-line": "var(--color-code-line-number)",
};

/** Chrome spacing steps that are not on the RSSB scale (AlignUI measurements). */
const chromeSpace = Object.fromEntries(
  [1, 3, 5, 6, 7, 10, 14, 18, 20, 22, 28, 34, 36, 42, 44, 52, 56, 80, 84].map((k) => [String(k), `var(--space-${k})`]),
);

const sizes = {
  "shell-max": "var(--size-shell-max)",
  sidebar: "var(--size-sidebar)",
  "shell-gap": "var(--size-shell-gap)",
  topbar: "var(--size-topbar)",
  "topbar-mobile": "var(--size-topbar-mobile)",
  content: "var(--size-content-max)",
  rail: "var(--size-rail)",
  "search-trigger": "var(--size-search-trigger)",
  "search-dialog": "var(--size-search-dialog)",
  "search-max-h": "var(--size-search-max-h)",
  menu: "var(--size-menu)",
  popover: "var(--size-popover)",
  "preview-min": "var(--size-preview-min)",
  "code-max": "var(--size-code-max)",
  "swatch-band": "var(--size-swatch-band)",
  "table-min": "var(--size-table-min)",
};

const type = (size: string) =>
  [`var(--text-${size})`, { lineHeight: `var(--leading-${size})` }] as [string, { lineHeight: string }];

/** Everything the chrome adds on top of the preset. */
const chrome: Record<string, Record<string, unknown>> = {
  backgroundColor: chromeColours,
  textColor: chromeColours,
  borderColor: chromeColours,
  divideColor: chromeColours,
  outlineColor: chromeColours,
  ringColor: chromeColours,
  ringOffsetColor: chromeColours,
  placeholderColor: chromeColours,
  spacing: chromeSpace,
  borderRadius: {
    "2xs": "var(--radius-2xs)",
    xs: "var(--radius-xs)",
    "docs-sm": "var(--radius-sm)",
    "docs-md": "var(--radius-md)",
    "docs-lg": "var(--radius-lg)",
    "2xl": "var(--radius-2xl)",
    "3xl": "var(--radius-3xl)",
  },
  ringWidth: { 1: "var(--border-width)" },
  boxShadow: {
    xs: "var(--shadow-xs)",
    raised: "var(--shadow-raised)",
    overlay: "var(--shadow-overlay)",
    "swatch-band": "var(--shadow-swatch-band)",
  },
  fontWeight: {
    regular: "var(--font-weight-regular)",
    medium: "var(--font-weight-medium)",
    semibold: "var(--font-weight-semibold)",
  },
  fontSize: {
    tag: type("tag"),
    xs: type("xs"),
    sm: type("sm"),
    md: type("md"),
    lg: type("lg"),
    xl: type("xl"),
    "2xl": type("2xl"),
    "3xl": type("3xl"),
    code: type("code"),
    "code-sm": type("code-sm"),
  },
  letterSpacing: {
    normal: "0",
    h1: "var(--tracking-h1)",
    heading: "var(--tracking-heading)",
    lead: "var(--tracking-lead)",
    body: "var(--tracking-body)",
    label: "var(--tracking-label)",
    caps: "var(--tracking-caps)",
  },
  transitionDuration: {
    base: "var(--duration-base)",
    slide: "var(--duration-slide)",
    drawer: "var(--duration-drawer)",
    accordion: "var(--duration-accordion)",
  },
  transitionTimingFunction: {
    "out-expo": "var(--ease-out-expo)",
    drawer: "var(--ease-drawer)",
    tab: "var(--ease-tab)",
  },
  width: sizes,
  minWidth: sizes,
  maxWidth: sizes,
  height: sizes,
  minHeight: sizes,
  maxHeight: sizes,
  gridTemplateColumns: {
    shell: "var(--size-sidebar) minmax(0, 1fr)",
    "with-rail": "minmax(0, 1fr) var(--size-rail)",
    swatches: "repeat(auto-fill, minmax(var(--size-swatch-min), 1fr))",
  },
  zIndex: {
    sidebar: "30",
    dialog: "50",
  },
};

/**
 * Sections whose keys share one class prefix (text-sm is a font size, text-muted a colour), so a
 * key in any of them must be unique across the group. Spacing feeds every spacing utility.
 */
const GROUPS: string[][] = [
  ["backgroundColor"],
  ["textColor", "fontSize"],
  ["borderColor", "borderWidth"],
  ["divideColor"],
  ["outlineColor", "outlineWidth"],
  ["ringColor", "ringWidth"],
  ["ringOffsetColor", "ringOffsetWidth"],
  ["placeholderColor"],
  ["fill"],
  ["stroke"],
  ["spacing", "padding", "gap", "width", "minWidth", "maxWidth", "height", "minHeight", "maxHeight", "size"],
  ["borderRadius"],
  ["boxShadow"],
  ["fontFamily", "fontWeight"],
  ["letterSpacing"],
  ["lineHeight"],
  ["transitionDuration"],
  ["transitionTimingFunction"],
  ["gridTemplateColumns"],
  ["zIndex"],
];

function assertNoCollision(preset: Config, add: typeof chrome) {
  const theme = (preset.theme ?? {}) as Record<string, unknown>;
  const ext = (theme.extend ?? {}) as Record<string, unknown>;
  const keysOf = (o: unknown) => (o && typeof o === "object" ? Object.keys(o) : []);
  for (const section of Object.keys(add)) if (!GROUPS.some((g) => g.includes(section))) throw new Error(`tailwind.config.ts: chrome section ${section} is in no collision group`);
  for (const group of GROUPS) {
    const rssbKeys = new Set(group.flatMap((s) => [...keysOf(theme[s]), ...keysOf(ext[s])]));
    for (const s of group) {
      for (const k of keysOf(add[s])) {
        if (rssbKeys.has(k)) throw new Error(`tailwind.config.ts: docs chrome key ${s}.${k} collides with an RSSB preset class (${group.join("/")}). Use the preset class, or name the chrome key docs-${k}.`);
      }
    }
  }
}
assertNoCollision(rssb, chrome);

const config: Config = {
  presets: [rssb],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./registry/**/*.{ts,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    // The RSSB breakpoints from the preset (sm 640, md 768, lg 1024: tokens breakpoint-*), so the
    // components render here as in a product, plus the docs chrome's own xl (1280, measured on the
    // AlignUI reference, docs-patterns.md section 8) for the on-this-page rail.
    screens: {
      ...((rssb.theme as { screens?: Record<string, string> }).screens ?? {}),
      xl: "1280px",
    },
    extend: chrome,
  },
  plugins: [],
};

export default config;
