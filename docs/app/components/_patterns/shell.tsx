import { ScreenFrame } from "@/components/docs/ScreenFrame";
import { SCREEN_REGISTRY, screenPath } from "../../screens/_registry";

/*
 * Docs only: a pattern example is a real product page (app/screens/<pattern>/<example>, the example
 * inside the product's AppShell), and its preview is that page in a same-origin frame at a real
 * window width, scaled to the docs column (ScreenFrame). The Code tab shows the page's content: what
 * a product's page.tsx returns, the shell living in the product's layout.
 */

/** The screen of one pattern example, or null when the example is not a screen. */
export function screenOf(pattern: string, example: string) {
  const screen = SCREEN_REGISTRY[pattern]?.[example];
  return screen ? { path: screenPath(pattern, example), device: screen.device, title: screen.title } : null;
}

/** The preview of a pattern's screen: the real page, scaled. */
export function Screen({ pattern, example }: { pattern: string; example: string }) {
  const s = screenOf(pattern, example);
  if (!s) throw new Error(`Screen: no screen ${pattern}/${example} in app/components/${pattern}/_screens.ts`);
  return <ScreenFrame src={s.path} title={`${s.title}: the page in a ${s.device === "phone" ? "390" : "1440"} window`} device={s.device} />;
}
