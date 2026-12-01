import type { Metadata } from "next";
import "./screens.css";

/* The pattern examples as real product pages (app/screens/<pattern>/<example>), for the docs
   previews' frames and "Open full page". Not in the nav, search, llms, sitemap or markdown twins;
   not indexed. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ScreensLayout({ children }: { children: React.ReactNode }) {
  return children;
}
