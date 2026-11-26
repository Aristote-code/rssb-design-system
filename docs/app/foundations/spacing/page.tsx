import type { Metadata } from "next";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { ScaleTable } from "@/components/docs/ScaleTable";
import { Code } from "@/components/docs/Typography";
import { cssVar, rssb } from "@/lib/rssb";
import { tokenExcerpt } from "@/lib/tokens";

export const metadata: Metadata = { title: "Spacing" };

const usageCode = `.form-actions {
  display: flex;
  gap: var(--rssb-space-8);
  margin-top: var(--rssb-space-24);
  padding-top: var(--rssb-space-16);
}`;

export default function SpacingPage() {
  const all = rssb().spacing.tokens.map((t) => ({ name: t.name, cssVar: cssVar(t.name), usage: t.usage }));
  const scale = all.filter((t) => t.name.startsWith("space-"));
  const button = all.filter((t) => t.name.startsWith("button-"));
  const control = all.filter((t) => t.name.startsWith("control-"));
  const COMPONENT = /^(selection|switch|menu|avatar|empty-state|measure|dialog|table-row|sidenav|progress|logo)-/;
  const component = all.filter((t) => COMPONENT.test(t.name));
  const asItem = (t: { name: string; usage: string }) => ({ name: t.name, cssVar: cssVar(t.name), usage: t.usage });
  const breakpoints = (rssb().breakpoint?.tokens ?? []).map(asItem);
  const layers = (rssb().layer?.tokens ?? []).map(asItem);
  return (
    <FoundationPage
      href="/foundations/spacing"
      title="Spacing"
      lead="A 4px spacing scale named by its pixel value, the fixed sizes of controls and components, the breakpoints and the stacking order. Use a step for every padding, margin and gap."
      families={[
        {
          id: "scale",
          title: "Spacing scale",
          description: (
            <>
              Every step but <Code>space-2</Code> is a multiple of 4. Each bar is drawn at the width of its token.
            </>
          ),
          content: <ScaleTable kind="space" items={scale} caption="Spacing tokens" />,
        },
        {
          id: "button-sizes",
          title: "Button sizes",
          description: (
            <>
              Component tokens for the Button: one height per size for every type and state. Where a value equals a
              scale step, <Code>app/tokens.css</Code> writes it as that step.
            </>
          ),
          content: <ScaleTable kind="space" items={button} caption="Button size tokens" />,
        },
        {
          id: "control-heights",
          title: "Control heights",
          description: (
            <>
              One height per size for every single-line control, so a medium input sits next to a medium button. The
              Button heights are aliases of these (<Code>--rssb-button-md-height</Code> is{" "}
              <Code>var(--rssb-control-md-height)</Code>): one source. Use <Code>sm</Code> only in dense desktop tables
              and toolbars, never on touch screens.
            </>
          ),
          content: <ScaleTable kind="space" items={control} caption="Control height tokens" />,
        },
        {
          id: "component-sizes",
          title: "Component sizes",
          description: (
            <>
              Fixed sizes that belong to one component: selection boxes, switches, menus, avatars, empty-state media,
              dialogs, table rows, the side navigation, progress bars and the logo. Each has a preset class named after
              it, such as <Code>size-avatar-40</Code>, <Code>w-dialog-md-width</Code> or{" "}
              <Code>max-h-menu-max-height</Code>; the component sets them, so product code never names them.
            </>
          ),
          content: <ScaleTable kind="space" items={component} caption="Component size tokens" />,
        },
        {
          id: "breakpoints",
          title: "Breakpoints",
          description: (
            <>
              Three min-width breakpoints, the only screens in the RSSB preset: <Code>sm:</Code>, <Code>md:</Code> and{" "}
              <Code>lg:</Code>. A media query cannot read a CSS variable, so the preset writes the px value; the{" "}
              <Code>--rssb-breakpoint-*</Code> variables are for scripts.
            </>
          ),
          content: <ScaleTable kind="plain" items={breakpoints} caption="Breakpoint tokens" />,
        },
        {
          id: "stacking",
          title: "Stacking order",
          description: (
            <>
              Four layers, from low to high, as classes of the same name (<Code>z-overlay</Code>). Menus sit above the
              modal layer so a menu opened inside a dialog shows. Never write a z-index number.
            </>
          ),
          content: <ScaleTable kind="plain" items={layers} caption="Stacking order tokens" />,
        },
      ]}
      usage={{
        intro: (
          <>
            Never type a pixel value. Each token is named by its value (<Code>--rssb-space-16</Code> is 16px), so a
            layout can be checked against a design by reading the code. The Tailwind classes keep the same numbers:{" "}
            <Code>p-16</Code> is 16px and <Code>gap-8</Code> is 8px (not Tailwind&apos;s 4px units), and a value off the
            scale, such as <Code>p-6</Code>, has no class.
          </>
        ),
        blocks: [
          {
            path: "/app/tokens.css",
            lang: "css",
            code: tokenExcerpt([
              "--rssb-space-4",
              "--rssb-space-8",
              "--rssb-space-12",
              "--rssb-space-16",
              "--rssb-space-24",
              "--rssb-space-32",
              "--rssb-button-md-height",
              "--rssb-button-md-padding-x",
            ]),
          },
          { path: "/components/form-actions.css", lang: "css", code: usageCode },
        ],
      }}
    />
  );
}
