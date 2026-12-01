"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * The docs site's own chrome (its skip link, sidebar and top bar), left out on the pattern screens
 * (app/screens): a screen is a product page, its AppShell alone, with its own skip link and <main>.
 */
export function DocsChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/screens/")) return null;
  return <>{children}</>;
}
