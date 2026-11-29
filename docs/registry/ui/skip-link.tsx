"use client";

/**
 * RSSB Skip link: the first thing a keyboard reaches on every page. "Skip to main content" jumps past
 * the navigation and the top bar to the page's <main>, so a keyboard or switch user does not tab
 * through every menu item on every page (WCAG 2.4.1 Bypass blocks).
 *
 *   <SkipLink href="#main" />                                   // first element in <body>
 *   <SkipLink href="#main" lang="rw">Simbukira ku bikubiyemo</SkipLink>
 *
 * Hidden until it has keyboard focus, then drawn as a primary Button md (the RSSB Button, asChild on
 * an <a>) at the top start corner, space-16 in, above the page (z-popover). Activating it moves focus
 * to the target (the <main id="main" tabIndex={-1}> the App shell draws), not only the scroll, so the
 * next Tab continues inside the page.
 *
 * The App shell draws it for you: place it yourself only on a page that does not use the App shell.
 *
 * Needs: the RSSB Button (button.tsx, and so @radix-ui/react-slot, icon.tsx, icon-data.ts), the RSSB
 * tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export type SkipLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children"> & {
  /** The target: "#" and the id of the page's <main>. Default "#main". */
  href?: `#${string}`;
  /** The words, from the translation files. Default "Skip to main content". */
  children?: React.ReactNode;
};

/** A link to the page's main content, hidden until focused. Put it first in the page. */
export const SkipLink = React.forwardRef<HTMLAnchorElement, SkipLinkProps>(function SkipLink(
  { href = "#main", children = "Skip to main content", className, onClick, ...props },
  ref,
) {
  return (
    /* Visually hidden until the link inside has focus; then at the top start corner, above the page.
       The wrapper hides it, so the Button keeps its own size and padding. */
    <span data-part="skip-link" className={cn("sr-only focus-within:not-sr-only focus-within:absolute focus-within:start-16 focus-within:top-16 focus-within:z-popover", className)}>
      <Button asChild variant="primary" size="md">
        <a
          ref={ref}
          href={href}
          data-rssb="skip-link"
          {...props}
          onClick={(e) => {
            onClick?.(e);
            if (e.defaultPrevented) return;
            const target = document.getElementById(href.slice(1));
            if (!target) return;
            /* Move focus, not only the scroll: the next Tab continues inside the page. */
            e.preventDefault();
            if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
            target.scrollIntoView({ block: "start" });
          }}
        >
          {children}
        </a>
      </Button>
    </span>
  );
});
