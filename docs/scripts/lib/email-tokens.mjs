// Writes registry/email/email-tokens.ts: the tokens an RSSB email uses, resolved to literals.
// Mail clients have no CSS variables, so an email's colours, sizes and fonts are written into its
// inline styles as values; this file is the one place (besides app/tokens.css) where those values
// live as literals (check:tokens knows it). Called by npm run tokens (build-tokens.mjs).
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

/* The roles of an email, by the token that fills each. Light values inline; dark values in the
   prefers-color-scheme block the email carries. */
const COLOURS = {
  page: "bg-canvas",
  surface: "bg-surface",
  subtle: "bg-subtle",
  text: "text-primary",
  secondary: "text-secondary",
  muted: "text-muted",
  link: "text-link",
  action: "bg-primary",
  onAction: "text-on-primary",
  divider: "border-default",
};
const SPACE = ["space-4", "space-8", "space-12", "space-16", "space-24", "space-32", "space-40", "space-48"];
const RADIUS = ["radius-sm", "radius-md", "radius-lg"];
const TYPE = ["feature-bold", "content-regular", "content-bold", "caption-regular", "caption-medium", "caption-bold"];

export function writeEmailTokens(json, docsDir) {
  const colour = new Map(json.color.tokens.map((t) => [t.name, t]));
  const resolve = (name, th) => {
    const t = colour.get(name);
    if (!t) throw new Error(`email-tokens: no colour token ${name}`);
    const val = t.value[th];
    const m = /^\{(.+)\}$/.exec(val);
    return (m ? resolve(m[1], th) : val).toLowerCase();
  };
  const px = (family, name) => {
    const t = json[family].tokens.find((x) => x.name === name);
    if (!t) throw new Error(`email-tokens: no ${family} token ${name}`);
    return parseInt(t.value, 10);
  };
  const styles = new Map(json.type.groups.flatMap((g) => g.styles).map((s) => [s.name, s]));
  const light = {};
  const dark = {};
  for (const [role, token] of Object.entries(COLOURS)) {
    light[role] = resolve(token, "light");
    dark[role] = resolve(token, "dark");
    for (const v of [light[role], dark[role]]) if (!/^#[0-9a-f]{6}$/.test(v)) throw new Error(`email-tokens: ${token} is ${v}; an email colour must be opaque`);
  }
  const space = Object.fromEntries(SPACE.map((n) => [n.replace("space-", "s"), px("spacing", n)]));
  const radius = Object.fromEntries(RADIUS.map((n) => [n.replace("radius-", ""), px("radius", n)]));
  const type = Object.fromEntries(
    TYPE.map((n) => {
      const s = styles.get(n);
      if (!s) throw new Error(`email-tokens: no type style ${n}`);
      return [n.replace(/-(\w)/g, (_, c) => c.toUpperCase()), { size: parseInt(s.fontSize, 10), lineHeight: parseInt(s.lineHeight, 10), weight: s.fontWeight }];
    }),
  );
  const font = json.type.families.sans;
  const src = `/* =============================================================================
   RSSB email tokens. GENERATED FILE, DO NOT EDIT BY HAND.
   Written by npm run tokens (docs/scripts/lib/email-tokens.mjs) from tokens/tokens.json.
   Mail clients have no CSS variables: an email writes these values into its inline styles.
   This is the one file besides app/tokens.css where colour literals live (check:tokens).
   ============================================================================= */

/** The token behind each role (for the docs and the tests). */
export const EMAIL_TOKEN_NAMES = ${JSON.stringify(COLOURS, null, 2)} as const;

/** Light values: written inline. */
export const EMAIL_LIGHT = ${JSON.stringify(light, null, 2)} as const;

/** Dark values: written in the email's prefers-color-scheme: dark block (clients that honour it). */
export const EMAIL_DARK = ${JSON.stringify(dark, null, 2)} as const;

/** Spacing in px (space-4 ... space-48). */
export const EMAIL_SPACE = ${JSON.stringify(space, null, 2)} as const;

/** Radius in px. */
export const EMAIL_RADIUS = ${JSON.stringify(radius, null, 2)} as const;

/** Text styles in px: size, line height, weight. */
export const EMAIL_TYPE = ${JSON.stringify(type, null, 2)} as const;

/** The system font stack (web fonts do not load in mail clients): DM Sans first, then the fallbacks. */
export const EMAIL_FONT = ${JSON.stringify(font)};

export type EmailRole = keyof typeof EMAIL_LIGHT;
`;
  const out = path.join(docsDir, "registry", "email", "email-tokens.ts");
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, src);
  return out;
}
