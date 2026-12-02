import type { Metadata, Viewport } from "next";
import { DM_Sans, UnifrakturMaguntia } from "next/font/google";
import "./globals.css";
import { DocsChrome } from "@/components/shell/DocsChrome";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import { SearchProvider } from "@/components/shell/Search";
import { NavProvider } from "@/components/shell/NavContext";
import { navInitScript, themeInitScript } from "@/components/shell/init-scripts";
import { getNav } from "@/lib/nav-server";
import { DocsHelper } from "@/components/helper/DocsHelper";
import { buildHelperIndex } from "@/components/helper/index-server";

// DM Sans from Google Fonts (RSSB type, tokens/tokens.json). Loaded as the
// variable font so every weight the tokens and the docs chrome use is present;
// its family name lands in --font-dm-sans, which --rssb-font-sans reads first.
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
// The Avatar letter: Cloister Black where it is installed, else this open-licence blackletter
// (Cloister Black's licence restricts embedding, so it is never served). --rssb-font-monogram reads it.
const monogram = UnifrakturMaguntia({ subsets: ["latin"], weight: "400", variable: "--font-unifraktur", display: "swap" });

export const metadata: Metadata = {
  title: { default: "RSSB Design System", template: "%s · RSSB Design System" },
  description: "The RSSB design system: tokens, foundations and accessible React components.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${monogram.variable}`} suppressHydrationWarning>
      <body>
        {/* The stored theme and closed sidebar groups are applied by this blocking script, the first
            thing in <body>: it runs before any content is parsed (the stylesheets in <head> already
            block paint), so neither flashes. It is not in <head> on purpose: React hydrates a
            <head> child by walking the head's nodes, skips foreign elements but fails on a foreign
            text node, and hosts inject those (Netlify adds "\n<!-- … -->" after <meta charset>),
            which threw React error 418 on every page. With nothing of ours in <head>, React never walks it.
            npm run check:export serves the export with that injection and fails on any error. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + navInitScript }} />
        <DocsChrome>
        <a
          href="#main"
          className="sr-only z-dialog rounded-docs-sm bg-surface px-12 py-8 text-sm font-medium text-text-strong shadow-raised focus:not-sr-only focus:fixed focus:left-16 focus:top-16"
        >
          Skip to content
        </a>
        </DocsChrome>
        <NavProvider nav={getNav()}>
        <SearchProvider>
          {/* The helper (components/helper): wraps the shell so a plan survives page changes; its
              orb comes first in the Tab order. Not drawn on /screens/*, fixtures or Figma pages. */}
          <DocsHelper index={buildHelperIndex()}>
          {/* Shell (globals.css "Shell"): the sidebar is pinned to the left edge (>= 1024), the
              frame beside it holds the top bar and the page; each page centres only its content
              column and pins its "On this page" rail to the right edge (DocPage). */}
          <DocsChrome>
            <Sidebar />
          </DocsChrome>
          <div className="docs-frame min-w-0">
            <DocsChrome>
              <TopBar />
            </DocsChrome>
            {children}
          </div>
          </DocsHelper>
        </SearchProvider>
        </NavProvider>
      </body>
    </html>
  );
}
