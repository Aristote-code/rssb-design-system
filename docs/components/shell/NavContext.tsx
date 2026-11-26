"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { NavGroup } from "@/lib/nav";

/** The docs nav, built on the server (lib/nav-server.ts) and handed to the client shell. */
const NavContext = createContext<NavGroup[]>([]);

export function NavProvider({ nav, children }: { nav: NavGroup[]; children: ReactNode }) {
  return <NavContext.Provider value={nav}>{children}</NavContext.Provider>;
}

export const useNav = () => useContext(NavContext);
