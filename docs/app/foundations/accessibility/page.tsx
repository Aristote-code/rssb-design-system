import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { CellText, DocTable } from "@/components/docs/DocTable";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { Code } from "@/components/docs/Typography";

export const metadata: Metadata = { title: "Accessibility" };

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="prose-a">
    {children}
  </Link>
);

/* What every pull request runs (.github/workflows/verify.yml runs npm run verify). Keep each row true to the scripts. */
const CHECKS: { key: string; check: string; covers: ReactNode; command: string[] }[] = [
  {
    key: "axe",
    check: "axe-core",
    covers: "The WCAG 2.2 A and AA rules on every component page, its fixtures and its open overlays (dialogs, drawers, menus), in light and dark, at desktop and phone widths. Any violation fails.",
    command: ["npm run test:components"],
  },
  {
    key: "contrast",
    check: "Contrast",
    covers: "Every text, border and icon pair the token notes name, and every state in every component's colour table, in both themes: 4.5:1 for text, 3:1 for controls, state edges and the focus ring.",
    command: ["npm run check:contrast"],
  },
  {
    key: "behaviour",
    check: "Keyboard, focus and target size",
    covers: "Each component's own browser test: the keyboard path (Tab, Enter, Space, arrows, Escape), the visible focus ring, and the height of every size and state.",
    command: ["npm run test:components"],
  },
  {
    key: "rules",
    check: "rssb check rules",
    covers: (
      <>
        Every docs example and page against the lint and checker rules: <Code>button-icon-only-label</Code>, <Code>icon-label</Code>, <Code>raw-element</Code>,{" "}
        <Code>global/clickable-div</Code>, <Code>global/heading-outline</Code>, <Code>global/missing-lang</Code>, <Code>global/no-focus-ring</Code> and the rest.
      </>
    ),
    command: ["npm run test:lint-usage", "npm run test:checker"],
  },
];

/* What a component does on its own, and where it is defined. */
const GUARANTEES: { key: string; what: string; does: ReactNode; where: ReactNode }[] = [
  {
    key: "focus",
    what: "Focus ring",
    does: (
      <>
        Keyboard focus draws an outline <Code>focus-ring-width</Code> wide in <Code>border-focus</Code>, <Code>focus-ring-offset</Code> away; red (
        <Code>border-focus-error</Code>) on the destructive Buttons, white (<Code>border-focus-inverse</Code>) on a brand gradient.
      </>
    ),
    where: (
      <>
        <A href="/foundations/colour#semantic">Colour</A>, <A href="/foundations/shadow">Shadow</A>, <A href="/components/button">Button</A>
      </>
    ),
  },
  {
    key: "keyboard",
    what: "Keyboard",
    does: "Every action is a real button or link, reached with Tab. Menus, tabs, comboboxes, the date picker and the tree view follow the WAI-ARIA Authoring Practices keys. A dialog or drawer holds focus and gives it back on close.",
    where: (
      <>
        <A href="/components/dropdown-menu">Dropdown menu</A>, <A href="/components/tabs">Tabs</A>, <A href="/components/combobox">Combobox</A>, <A href="/components/modal">Modal</A>,{" "}
        <A href="/components/skip-link">Skip link</A>
      </>
    ),
  },
  {
    key: "names",
    what: "Names",
    does: (
      <>
        Every control has an accessible name: a field&apos;s label is tied to its box, and its hint and error are linked with <Code>aria-describedby</Code>. An icon-only control needs an{" "}
        <Code>aria-label</Code>; decorative icons are hidden.
      </>
    ),
    where: (
      <>
        <A href="/components/field">Field</A>, <A href="/components/button">Button</A>, <A href="/foundations/icons">Icons</A>
      </>
    ),
  },
  {
    key: "target",
    what: "Target size",
    does: (
      <>
        Controls are 36, 40 or 48 tall, one height per size. On touch screens use md (40) or larger; <Code>rssb check</Code> measures it (<Code>global/small-touch-targets</Code>).
      </>
    ),
    where: <A href="/foundations/spacing#control-heights">Control heights</A>,
  },
  {
    key: "motion",
    what: "Reduced motion",
    does: (
      <>
        Transitions use <Code>duration-fast</Code> and <Code>ease-standard</Code> and stop under <Code>prefers-reduced-motion</Code>; loops such as Skeleton and Spinner run only
        when motion is allowed.
      </>
    ),
    where: (
      <>
        <A href="/foundations/illustration#motion">Illustration</A>, <A href="/components/skeleton">Skeleton</A>, <A href="/components/spinner">Spinner</A>
      </>
    ),
  },
];

export default function AccessibilityPage() {
  return (
    <FoundationPage
      href="/foundations/accessibility"
      title="Accessibility"
      lead="Every RSSB screen meets WCAG 2.2 level AA. The components carry most of it, every pull request checks it, and each product team checks what only its own screens can show."
      families={[
        {
          id: "target",
          title: "Target",
          description: (
            <>
              <strong>WCAG 2.2, level AA</strong>, on every screen, at every width, in light and dark, in Kinyarwanda, French and English.
            </>
          ),
        },
        {
          id: "checks",
          title: "Checked on every pull request",
          description: (
            <>
              CI runs <Code>npm run verify</Code> on every pull request and on <Code>main</Code>, and fails on the first check that fails.
            </>
          ),
          content: (
            <DocTable
              caption="What every pull request checks"
              columns={[
                { label: "Check", width: "22%" },
                { label: "What it covers", width: "52%" },
                { label: "Command", width: "26%" },
              ]}
              rows={CHECKS.map((c) => ({
                key: c.key,
                cells: [<CellText key="c">{c.check}</CellText>, <CellText key="w">{c.covers}</CellText>, <CellText key="m">{c.command.map((cmd, i) => (<Fragment key={cmd}>{i > 0 && ", "}<Code>{cmd}</Code></Fragment>))}</CellText>],
              }))}
            />
          ),
        },
        {
          id: "components",
          title: "Built into every component",
          description: <>Copy a component unchanged and it keeps these. Restyling one can break them.</>,
          content: (
            <DocTable
              caption="What every component guarantees"
              columns={[
                { label: "Guarantee", width: "18%" },
                { label: "What the component does", width: "52%" },
                { label: "Where", width: "30%" },
              ]}
              rows={GUARANTEES.map((g) => ({
                key: g.key,
                cells: [<CellText key="g">{g.what}</CellText>, <CellText key="d">{g.does}</CellText>, <CellText key="w">{g.where}</CellText>],
              }))}
            />
          ),
        },
        {
          id: "your-screens",
          title: "Checked by your team",
          description: <>Automated checks cannot hear a screen or read it in context. Before a screen ships, check it by hand:</>,
          content: (
            <ul className="prose-ul">
              <li>
                <strong>A screen reader</strong> through each task: TalkBack on Android, VoiceOver on iOS and macOS, NVDA on Windows. Every control is named, the order follows the
                screen, and results and errors are announced.
              </li>
              <li>
                <strong>Zoom to 200%</strong> in the browser: nothing is cut off, hidden or overlapping, and the page scrolls only up and down.
              </li>
              <li>
                <strong>Real content in Kinyarwanda, French and English</strong>: long words and labels wrap, nothing is truncated, and <Code>lang</Code> is set on the page and on
                any passage in another language.
              </li>
            </ul>
          ),
        },
        {
          id: "in-your-product",
          title: "In your product",
          description: (
            <>
              Run <Code>rssb check</Code> on your screens and axe in your own tests, with the same WCAG 2.2 A and AA rules: <A href="/installation#testing">Installation, Testing</A>.
            </>
          ),
        },
      ]}
    />
  );
}
