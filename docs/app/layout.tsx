import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import { SearchProvider } from "@/components/shell/Search";
import { themeInitScript } from "@/components/shell/ThemeToggle";
import { NavProvider } from "@/components/shell/NavContext";
import { getNav } from "@/lib/nav-server";

// DM Sans from Google Fonts (RSSB type, tokens/tokens.json). Loaded as the
// variable font so every weight the tokens and the docs chrome use is present;
// its family name lands in --font-dm-sans, which --rssb-font-sans reads first.
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });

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
    <html lang="en" className={dmSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-dialog rounded-docs-sm bg-surface px-12 py-8 text-sm font-medium text-text-strong shadow-raised focus:not-sr-only focus:fixed focus:left-16 focus:top-16"
        >
          Skip to content
        </a>
        <NavProvider nav={getNav()}>
        <SearchProvider>
          {/* Shell (globals.css "Shell"): the sidebar is pinned to the left edge (>= 1024), the
              frame beside it holds the top bar and the page; each page centres only its content
              column and pins its "On this page" rail to the right edge (DocPage). */}
          <Sidebar />
          <div className="docs-frame min-w-0">
            <TopBar />
            {children}
          </div>
        </SearchProvider>
        </NavProvider>
      </body>
    </html>
  );
}
