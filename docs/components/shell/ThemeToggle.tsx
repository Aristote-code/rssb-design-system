"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";
import { Button } from "@/registry/ui/button";

export const THEME_KEY = "rssb-docs-theme";

/** Runs in <head> before paint so the stored choice never flashes. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();`;

function effectiveIsDark() {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark") return true;
  if (attr === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeToggle({ size = "desktop" }: { size?: "desktop" | "mobile" }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(effectiveIsDark());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setDark(effectiveIsDark());
    mq.addEventListener("change", sync);
    window.addEventListener("rssb-theme-change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("rssb-theme-change", sync);
    };
  }, []);

  function toggle() {
    const next = effectiveIsDark() ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage blocked: the choice lasts for this page view only */
    }
    window.dispatchEvent(new Event("rssb-theme-change"));
  }

  // RSSB ghost icon-only Button: sm beside the 36 search field on desktop, md on touch (mobile).
  // The sun and moon are chrome glyphs: the RSSB set has neither (components/icons.tsx).
  return (
    <Button
      variant="ghost"
      size={size === "desktop" ? "sm" : "md"}
      iconOnly
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      title={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <MoonIcon className="theme-icon-moon" />
      <SunIcon className="theme-icon-sun" />
    </Button>
  );
}
