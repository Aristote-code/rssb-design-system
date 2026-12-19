import type { ReactElement, SVGProps } from "react";
import type { IconName as NavIconKey } from "@/lib/nav";
import { Icon, type IconName } from "@/registry/ui/icon";

/**
 * Docs-chrome glyphs that have NO match in the RSSB icon set (specs/icon.spec.json).
 *
 * Every other icon in the docs chrome is the RSSB <Icon name> (registry/ui/icon.tsx). A glyph
 * stays here only while the set has nothing that means the same thing; when the RSSB set gains
 * one, swap the call site to <Icon> and delete the glyph. Drawn to sit beside RSSB icons: a 20 box
 * whose 1.25 stroke matches the RSSB icon at 20 (1.5 on its 24 grid), round caps and joins.
 *
 * Kept: SunIcon, MoonIcon (theme toggle), CodeIcon (Code tab), ReturnIcon (search "Enter" keycap
 * and result marker), and the nav marks for Colour, Typography, Spacing, Radius and Shadow.
 */

type P = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 20, children, ...rest }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

/** No sun in the RSSB set. */
export const SunIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="10" cy="10" r="3.25" />
    <path d="M10 2.75v1.5M10 15.75v1.5M2.75 10h1.5M15.75 10h1.5M4.9 4.9l1.06 1.06M14.04 14.04l1.06 1.06M4.9 15.1l1.06-1.06M14.04 5.96l1.06-1.06" />
  </Svg>
);
/** No moon in the RSSB set. */
export const MoonIcon = (p: P) => (
  <Svg {...p}>
    <path d="M16.25 12.1A6.5 6.5 0 0 1 7.9 3.75a6.5 6.5 0 1 0 8.35 8.35Z" />
  </Svg>
);
/** No code / brackets icon in the RSSB set. */
export const CodeIcon = (p: P) => (
  <Svg {...p}>
    <path d="m6.5 6.5-3.5 3.5 3.5 3.5M13.5 6.5l3.5 3.5-3.5 3.5M11.25 4.5l-2.5 11" />
  </Svg>
);
/** No return / enter-key icon in the RSSB set. */
export const ReturnIcon = (p: P) => (
  <Svg {...p}>
    <path d="M15.5 4.5v4a3 3 0 0 1-3 3h-8M8 8l-3.5 3.5L8 15" />
  </Svg>
);

/* Sidebar marks with no RSSB match (no palette, type, spacing, corner or elevation icon). */
const glyphs: Partial<Record<NavIconKey, (p: P) => ReactElement>> = {
  colour: (p) => (
    <Svg {...p}>
      <circle cx="10" cy="7" r="3.5" />
      <circle cx="7" cy="12.25" r="3.5" />
      <circle cx="13" cy="12.25" r="3.5" />
    </Svg>
  ),
  gradients: (p) => (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="13" height="13" rx="2.5" />
      <path d="M3.5 12.5 12.5 3.5M7.5 16.5l9-9" />
    </Svg>
  ),
  typography: (p) => (
    <Svg {...p}>
      <path d="M3.5 6V4.5h9V6M8 4.5v11M6 15.5h4M12.5 10.5V9.5h4v1M14.5 9.5v6M13.5 15.5h2" />
    </Svg>
  ),
  spacing: (p) => (
    <Svg {...p}>
      <path d="M3.5 3.5v13M16.5 3.5v13M6.5 10h7M8.5 8l-2 2 2 2M11.5 8l2 2-2 2" />
    </Svg>
  ),
  radius: (p) => (
    <Svg {...p}>
      <path d="M3.5 16.5V10a6.5 6.5 0 0 1 6.5-6.5h6.5" />
      <path d="M16.5 16.5v.01M13 16.5v.01M16.5 13v.01" />
    </Svg>
  ),
  shadow: (p) => (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="10" height="10" rx="2" />
      <path d="M16.5 7v7.5a2 2 0 0 1-2 2H7" />
    </Svg>
  ),
};

/** Sidebar items whose mark IS in the RSSB set. */
const rssb: Partial<Record<NavIconKey, IconName>> = {
  intro: "document-text",
  install: "import",
  localisation: "translate",
  status: "shield-tick",
  changelog: "clock",
  icons: "category",
  illustration: "gallery",
  accessibility: "profile-circle",
};

/** Sidebar item mark (20px): the RSSB icon when one fits, else the chrome glyph above. */
export function NavIcon({ name, className }: { name: NavIconKey; className?: string }) {
  const r = rssb[name];
  if (r) return <Icon name={r} size={20} className={className} />;
  const G = glyphs[name];
  return G ? <G className={className} /> : null;
}
