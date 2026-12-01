import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductShell } from "../../_shell";
import { SCREEN_REGISTRY } from "../../_registry";

/* One pattern example as a real product page: the example inside the product's AppShell, filling
   the window (layout follows the window), with the shell's skip link and one <main>. */

type Params = { pattern: string; example: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return Object.entries(SCREEN_REGISTRY).flatMap(([pattern, screens]) => Object.keys(screens).map((example) => ({ pattern, example })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { pattern, example } = await params;
  const screen = SCREEN_REGISTRY[pattern]?.[example];
  return { title: screen ? `${screen.title} (screen)` : "Screen", robots: { index: false, follow: false } };
}

export default async function ScreenPage({ params }: { params: Promise<Params> }) {
  const { pattern, example } = await params;
  const screen = SCREEN_REGISTRY[pattern]?.[example];
  if (!screen) notFound();
  const { Page, variant, current, trail, trailLang, titled, measure } = screen;
  return (
    <div data-screen={`${pattern}/${example}`}>
      <ProductShell variant={variant} current={current} trail={trail} trailLang={trailLang} titled={titled} measure={measure}>
        <Page />
      </ProductShell>
    </div>
  );
}
