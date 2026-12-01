import type { ComponentType } from "react";
import type { AppShellVariant } from "@/registry/ui/app-shell";

/**
 * One pattern example as a real product page (app/screens/<pattern>/<example>): the page's content
 * (what a product's page.tsx returns), the product it lives in and the window it is drawn for.
 * Each pattern lists its screens in app/components/<pattern>/_screens.ts.
 */
export type ScreenDef = {
  /** The page's title, for the browser tab (the page's own h1 is the PageHeader's). */
  title: string;
  /** "desktop": previewed in a 1440 window, scaled to the docs column. "phone": a 390 window, unscaled. */
  device: "desktop" | "phone";
  /** The product's shell. */
  variant: Exclude<AppShellVariant, "public">;
  /** The navigation item of this page (ProductShell's keys). */
  current: string;
  /** The Top bar's breadcrumb after its first level (the menu's section: a group, or the item itself): the list or page the person came through, then the record or step, each as its page's h1 says ("Possible duplicates", "Possible duplicate member"). Leave out on the page the item opens: a group's item then shows its own name. */
  trail?: string[];
  /** The page shows its own title (a record, a step of a flow, a form): the trail ends at its parent, the way back, and never repeats the title. */
  titled?: boolean;
  /** "form": a page for filling in, whose column of fields keeps a reading measure (the App shell's measure="form"). */
  measure?: "form";
  /** The last level's language when it is not English ("rw"). */
  trailLang?: string;
  /** The page's content. */
  Page: ComponentType;
};

export type ScreenMap = Record<string, ScreenDef>;
