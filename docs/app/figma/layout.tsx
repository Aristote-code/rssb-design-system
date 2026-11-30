import type { Metadata } from "next";
import "./figma.css";

/* Figma documentation pages (app/figma/[id]): not in the nav, search, llms or sitemap, not indexed. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

/* DM Mono for code-style text on these pages only (figma.css); React places the stylesheet in the head. */
const DM_MONO = "https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap";

export default function FigmaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="stylesheet" href={DM_MONO} precedence="default" />
      {children}
    </>
  );
}
