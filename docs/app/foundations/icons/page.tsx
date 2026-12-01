import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { IconGrid, type IconEntry } from "@/components/docs/IconGrid";
import { SourceBlock } from "@/components/docs/SourceBlock";
import { Code, P } from "@/components/docs/Typography";
import { cssVar, rssb } from "@/lib/rssb";
import { tokenExcerpt, tokenValue } from "@/lib/tokens";
import { Icon, ICON_BOLD_FALLBACKS, ICON_BULK_FALLBACKS, ICON_NAMES, type IconName, type IconVariant } from "@/registry/ui/icon";

export const metadata: Metadata = { title: "Icons" };

/* Names, categories and search words come from the list the generator compiles (never the SVG files). */
type IconList = { categories: Record<string, string>; statusNames: Record<string, string>; aliases: Record<string, string>; icons: IconEntry[] };
const list = JSON.parse(readFileSync(path.join(process.cwd(), "scripts", "icon-list.json"), "utf8")) as IconList;
const own = (o: Record<string, string>) => Object.entries(o).filter(([k]) => !k.startsWith("$"));
const statusNames = own(list.statusNames);
const aliases = own(list.aliases);
const icons: IconEntry[] = list.icons
  .map(({ name, category, keywords, figma }) => ({ name, category, keywords, ...(figma ? { figma } : {}) }))
  .sort((a, b) => a.name.localeCompare(b.name));

const SIZE_USE: Record<string, string> = {
  "icon-16": "Beside caption-size text (14/20), in dense table cells, chips and badges. A sm Button draws its icons at 16.",
  "icon-20": "The default. Beside body text (16/24), in inputs, menu items and list rows. A md or lg Button draws its icons at 20.",
  "icon-24": "A standalone icon that is the action (close a dialog, a toolbar action), empty states and feature lists.",
};
const STROKE: Record<string, string> = { "icon-16": "1px", "icon-20": "1.25px", "icon-24": "1.5px" };

/* The four styles side by side: the same drawings at every size, linear in a control's grey, bulk in the brand indigo, two-tone and bold in the text colour. */
const STYLE_SAMPLE: IconName[] = ["empty-wallet", "health", "people", "document-text", "calendar-tick", "security-safe"];
const STYLES: { variant: IconVariant; label: string; colour: string; use: string; never: string }[] = [
  {
    variant: "linear",
    label: "Linear",
    colour: "text-icon-strong",
    use: "The default, for direction and affordance: chevrons and arrows, the marks inside fields and menus, a Button's trailing icon, and the only icon of an icon-only control. One crisp stroke at 16 and 20.",
    never: "",
  },
  {
    variant: "bulk",
    label: "Bulk",
    colour: "text-icon-brand",
    use: "An icon that names a thing: side menu items, the leading icon of a labelled Button (the Button draws it), card, row and modal-header icons, feature lists, empty states. Standalone, in icon-brand.",
    never: "The only icon of a control, or inside a field or menu (icon-bulk-in-control).",
  },
  {
    variant: "twotone",
    label: "Two-tone",
    colour: "text-icon-strong",
    use: "The search glyph of a search trigger: the Top bar's search and the SearchField. The line drawing with its back part at 0.4 of the colour.",
    never: "Any other icon in a control (icon-bulk-in-control).",
  },
  {
    variant: "bold",
    label: "Bold (solid)",
    colour: "text-primary",
    use: "A selected or active state, where linear is the resting state: the active bottom-nav tab, a filled star. And solid marks: the Avatar's fallback person, the icon in a Modal or Drawer icon shell.",
    never: "As a control's resting look (icon-bold-in-control).",
  },
];

const installCode = `import { Icon } from "@/components/ui/icon";

export function PaymentReceived() {
  return (
    <p className="flex items-center gap-8 text-success">
      <Icon name="status-success" />
      Payment received
    </p>
  );
}`;

const sizeCode = `<Icon name="info-circle" size={16} />   {/* caption text, dense rows */}
<Icon name="info-circle" />              {/* 20, the default: body text */}
<Icon name="info-circle" size={24} />   {/* standalone action, empty state */}`;

const colourCode = `{/* Takes the colour of its text: */}
<p className="text-error">
  <Icon name="status-error" /> Enter a date of birth in the past
</p>

{/* Set apart from its text with an icon token: */}
<Icon name="chevron-down" className="text-icon-default" />

{/* A standalone bulk icon in the brand indigo: */}
<Icon name="empty-wallet" variant="bulk" size={24} className="text-icon-brand" />

{/* A bold icon takes the colour of its selected state: */}
<Link href="/claims" aria-current="page" className="text-primary">
  <Icon name="receipt-text" variant="bold" /> Claims
</Link>`;

const styleCode = `import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function PensionCard() {
  return (
    <div className="grid gap-12 rounded-lg bg-surface p-24">
      {/* Standalone: bulk (two-tone), brand colour */}
      <Icon name="empty-wallet" variant="bulk" size={24} className="text-icon-brand" />
      <Link href="/pension" className="text-content-bold text-link">
        Pension contributions
      </Link>
      {/* Inside a control: linear, the default (no variant) */}
      <Button variant="outline" leadingIcon="document-download">
        Download statement
      </Button>
    </div>
  );
}`;

const boldCode = `import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";

const tabs: { icon: IconName; label: string; href: string }[] = [
  { icon: "home-3", label: "Home", href: "/" },
  { icon: "receipt-text", label: "Claims", href: "/claims" },
];

export function TabBar({ current, saved, onSave }: { current: string; saved: boolean; onSave: () => void }) {
  return (
    <nav aria-label="Main" className="flex items-center justify-around bg-surface py-8">
      {tabs.map((t) => {
        const active = t.href === current;
        return (
          <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={active ? "text-primary" : "text-secondary"}>
            {/* Bold follows the state; the link states it with aria-current */}
            <Icon name={t.icon} variant={active ? "bold" : "linear"} size={24} />
            {t.label}
          </Link>
        );
      })}
      <Button iconOnly variant="ghost" aria-label="Save claim" aria-pressed={saved} onClick={onSave}>
        <Icon name="save-2" variant={saved ? "bold" : "linear"} />
      </Button>
    </nav>
  );
}`;

const a11yCode = `{/* Decorative: the words say it all. Hidden from screen readers by default. */}
<Button leadingIcon="add">Add dependant</Button>
<span className="flex items-center gap-4">
  <Icon name="calendar" size={16} /> Due 15 December
</span>

{/* Meaningful on its own: give it a label. */}
<Icon name="status-success" aria-label="Paid" />

{/* The icon is the whole control: label the control, not the icon. */}
<Button iconOnly variant="ghost" aria-label="Close dialog">
  <Icon name="close" />
</Button>`;

export default function IconsPage() {
  const sizeTokens = rssb().spacing.tokens.filter((t) => /^icon-\d+$/.test(t.name));
  return (
    <FoundationPage
      href="/foundations/icons"
      title="Icons"
      lead={`${ICON_NAMES.length} icons drawn on a 24 grid with a 1.5 stroke, in four styles: linear for direction and the only icon of a control, bulk for an icon that names a thing, two-tone for the search trigger, and bold (solid) for a selected or active state. One Icon component draws them by name, in the colour of the text around them.`}
      families={[
        {
          id: "set",
          title: "The set",
          description: (
            <>
              The RSSB icons are a curated subset of the free icons by{" "}
              <a href="https://iconsax.io" className="prose-a">
                Iconsax
              </a>{" "}
              in the linear style and its bulk, two-tone and bold (solid) twins (the vuesax set), compiled into the RSSB <Code>Icon</Code> component. Every icon has a name from a typed list, so an
              unknown name fails the type check and <Code>npm run lint:usage</Code>. Use only these icons: no other icon
              library, no hand-drawn SVG and no text glyphs (✕, →) as icons.
            </>
          ),
          content: (
            <>
              <P>
                Install: copy <Code>docs/registry/ui/icon.tsx</Code> and the generated{" "}
                <Code>docs/registry/ui/icon-data.ts</Code> into <Code>components/ui/</Code> unchanged. The data file holds
                all four styles, and the <Code>icon-brand</Code> colour comes with <Code>tokens.css</Code> and the preset. Both
                files are part of the product UI; the icons are not a separate download.
              </P>
              <SourceBlock path="/components/payment-received.tsx" code={installCode} />
            </>
          ),
        },
        {
          id: "sizes",
          title: "Sizes",
          description: (
            <>
              Three sizes from the <Code>icon-16</Code>, <Code>icon-20</Code> and <Code>icon-24</Code> tokens, set with the{" "}
              <Code>size</Code> prop (20 by default). Inside a Button, leave the size out: the button draws its icons at 16
              (sm) or 20 (md, lg). The stroke scales with the icon.
            </>
          ),
          content: (
            <>
              <DocTable
                caption="Icon size tokens"
                columns={[
                  { label: "Token", width: "18%" },
                  { label: "Value", width: "12%" },
                  { label: "Stroke", width: "12%" },
                  { label: "Usage", width: "46%" },
                  { label: "Preview", width: "12%" },
                ]}
                rows={sizeTokens.map((t) => ({
                  key: t.name,
                  cells: [
                    <Chip key="t">{t.name}</Chip>,
                    <CellText key="v">
                      <span className="font-mono">{tokenValue(cssVar(t.name))}</span>
                    </CellText>,
                    <CellText key="s">
                      <span className="font-mono">{STROKE[t.name]}</span>
                    </CellText>,
                    <CellText key="u">{SIZE_USE[t.name]}</CellText>,
                    <span key="p" className="flex text-primary">
                      <Icon name="profile-2user" size={Number(t.name.slice(5)) as 16 | 20 | 24} />
                    </span>,
                  ],
                }))}
              />
              <SourceBlock path="/components/sizes.tsx" code={sizeCode} />
            </>
          ),
        },
        {
          id: "styles",
          title: "Linear, bulk, two-tone and bold",
          description: (
            <>
              Every icon comes in four styles of the same drawing, set with <Code>variant</Code>, each with its places, as
              the RSSB member portal uses them (82% of its icons are bulk). Linear, the default, is one tone of strokes:
              direction, the marks inside fields and menus, and the only icon of a control, where small sizes need one crisp
              stroke. Bulk (<Code>variant=&quot;bulk&quot;</Code>) is the drawing filled with its back shape at 0.4 of the
              colour: every icon that names a thing, from side menu items to a labelled Button&apos;s leading icon. Two-tone (
              <Code>variant=&quot;twotone&quot;</Code>) is the line drawing with its back part at 0.4: the search trigger. Bold (
              <Code>variant=&quot;bold&quot;</Code>) is the drawing solid in one tone: it marks a selected or active state,
              where linear is the resting state, and draws solid marks such as the Avatar&apos;s fallback person and the icon
              in a Modal or Drawer icon shell. <Code>npm run lint:usage</Code> flags bulk in a control, and bold in a control
              that is not in a selected or active state.
            </>
          ),
          content: (
            <>
              <DocTable
                caption="Icon styles at each size"
                columns={[
                  { label: "Style", width: "12%" },
                  { label: "16", width: "14%" },
                  { label: "20", width: "16%" },
                  { label: "24", width: "18%" },
                  { label: "Use", width: "26%" },
                  { label: "Never", width: "14%" },
                ]}
                rows={STYLES.map((st) => ({
                  key: st.variant,
                  cells: [
                    <CellText key="s">{st.label}</CellText>,
                    ...([16, 20, 24] as const).map((size) => (
                      <span key={size} data-style-sample={st.variant} data-size={size} className={`flex flex-wrap items-center gap-8 ${st.colour}`}>
                        {STYLE_SAMPLE.map((n) => (
                          <Icon key={n} name={n} size={size} variant={st.variant} />
                        ))}
                      </span>
                    )),
                    <CellText key="u">{st.use}</CellText>,
                    <CellText key="n">{st.never || "\u2014"}</CellText>,
                  ],
                }))}
              />
              <P>
                A few icons have no matching bulk drawing in the free set and draw the linear icon in both styles:{" "}
                {ICON_BULK_FALLBACKS.map((n, i) => (
                  <span key={n}>
                    {i ? ", " : ""}
                    <Code>{n}</Code>
                  </span>
                ))}
                . In bold,{" "}
                {Object.entries(ICON_BOLD_FALLBACKS).map(([n, draws], i) => (
                  <span key={n}>
                    {i ? ", " : ""}
                    <Code>{n}</Code> draws {draws}
                  </span>
                ))}
                . Use them as they are; never fake a fill.
              </P>
              <SourceBlock path="/components/pension-card.tsx" code={styleCode} />
              <P>
                Bold in a control follows its state: <Code>variant=&#123;active ? &quot;bold&quot; : &quot;linear&quot;&#125;</Code>,
                with the state also on the control (aria-current, aria-selected or aria-pressed), so the solid shape is never
                the only sign.
              </P>
              <SourceBlock path="/components/tab-bar.tsx" code={boldCode} />
            </>
          ),
        },
        {
          id: "colour",
          title: "Colour",
          description: (
            <>
              An icon is drawn in <Code>currentColor</Code>: beside text it takes the text&apos;s colour, which is almost
              always right (a <Code>status-error</Code> icon in an error message is <Code>text-error</Code>). To set an icon apart
              from its text, put an icon token on it: <Code>icon-default</Code> for icons that support text (chevrons,
              field icons), <Code>icon-strong</Code> for an icon that is the action and <Code>icon-brand</Code> for a
              standalone bulk icon. A bold icon takes the colour of its selected or active state. Never a literal colour or a primitive.
            </>
          ),
          content: <SourceBlock path="/components/colour.tsx" code={colourCode} />,
        },
        {
          id: "status",
          title: "Status icons",
          description: (
            <>
              One icon per status, named for its meaning. Use these names wherever an icon shows a status: messages,
              badges, empty states, progress. Iconsax&apos;s own names read backwards (its <Code>danger</Code> is the
              triangle and its <Code>warning</Code> the octagon), so they are kept only as aliases that still draw, and{" "}
              <Code>npm run lint:usage</Code> flags them. Pair every status icon with a word: status is never an icon or a
              colour alone.
            </>
          ),
          content: (
            <>
              <DocTable
                caption="Status icon names"
                columns={[
                  { label: "Name", width: "24%" },
                  { label: "Means", width: "56%" },
                  { label: "Icon", width: "20%" },
                ]}
                rows={statusNames.map(([name, means]) => ({
                  key: name,
                  cells: [
                    <Chip key="n">{name}</Chip>,
                    <CellText key="m">{means}</CellText>,
                    <span key="i" className="flex text-primary">
                      <Icon name={name as IconName} />
                    </span>,
                  ],
                }))}
              />
              <DocTable
                caption="Old names kept as aliases (flagged by lint:usage)"
                columns={[
                  { label: "Old name", width: "30%" },
                  { label: "Write instead", width: "70%" },
                ]}
                rows={aliases.map(([alias, use]) => ({
                  key: alias,
                  cells: [<Chip key="a">{alias}</Chip>, <Chip key="u">{use}</Chip>],
                }))}
              />
            </>
          ),
        },
        {
          id: "accessibility",
          title: "Accessibility",
          description: (
            <>
              Icons are decorative by default: the component sets <Code>aria-hidden</Code>, because the words next to them
              carry the meaning. When an icon carries meaning on its own (a status with no word beside it), give it an{" "}
              <Code>aria-label</Code>; it is then announced as an image. When the icon is the whole control, label the
              control (an <Code>iconOnly</Code> Button with <Code>aria-label</Code>), not the icon. Never put meaning in an
              icon alone where a word fits: pair a status icon with a word (&ldquo;Paid&rdquo;).
            </>
          ),
          content: <SourceBlock path="/components/accessibility.tsx" code={a11yCode} />,
        },
        {
          id: "adding-icons",
          title: "Adding and finding icons",
          content: (
            <ul className="prose-ul">
              <li>
                Use only icons from this set. When the one you need is missing, use the closest icon whose meaning is right, or
                none, and report the gap (AGENTS.md). The design system team adds icons to <Code>docs/scripts/icon-list.json</Code>{" "}
                and compiles them with <Code>npm run icons</Code>, only from the Iconsax free linear style and its bulk,
                two-tone and bold twins, so the set keeps one drawing per name and one licence.
              </li>
              <li>
                The icons ship inside the RSSB <Code>Icon</Code> component and are never handed out as SVG files: the licence
                allows the component, not a downloadable pack. This page shows names and usage only.
              </li>
              <li>
                The stroke is 1.5 on the 24 grid and scales with the icon (1.25px at 20, 1px at 16), so small icons, such as
                the arrow in a small button, draw thinner and keep their proportions.
              </li>
              <li>
                Names follow the vuesax layer names (<Code>setting-2</Code>, <Code>profile-2user</Code>, <Code>save-2</Code>);
                the chevrons are <Code>chevron-up</Code>, <Code>-down</Code>, <Code>-left</Code> and <Code>-right</Code>. The
                search below also matches the design set name: type Wallet or 2users.
              </li>
            </ul>
          ),
        },
        {
          id: "all-icons",
          title: "All icons",
          description: (
            <>
              Search by name, use or design set name, and switch the style to see every icon linear, bulk, two-tone or bold. Copy usage
              copies the JSX for the icon in that style; there is no SVG to copy or download.
            </>
          ),
          content: <IconGrid icons={icons} categories={list.categories} />,
        },
      ]}
      usage={{
        intro: (
          <>
            The size tokens, as written in <Code>app/tokens.css</Code>. Where a value equals a spacing step, the file
            writes it as that step.
          </>
        ),
        blocks: [{ path: "/app/tokens.css", lang: "css", code: tokenExcerpt(sizeTokens.map((t) => cssVar(t.name))) }],
      }}
    />
  );
}
