import type { Metadata } from "next";
import { DocTable } from "@/components/docs/DocTable";
import { FigmaParityTable } from "@/components/docs/FigmaParityTable";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { Code } from "@/components/docs/Typography";
import { cssVar, rssb } from "@/lib/rssb";
import { tokenExcerpt } from "@/lib/tokens";

export const metadata: Metadata = { title: "Gradients" };

type GradientToken = { name: string; value: { light: string; dark: string }; usage: string; text?: string[]; decorative?: string[]; marks?: string[]; ease?: { curve: string; extent?: string; end?: string } };

/* The job of each gradient in a few words, in the order of the token file. */
const JOB: Record<string, string> = {
  "gradient-brand": "The member summary, the promo card (in the side menu or as a banner)",
  "gradient-brand-deep": "The brand panel of a sign-in or sign-up page",
  "gradient-action": "The fill of the main button (the primary Button draws it)",
  "gradient-wash": "A landing page's intro strip, the lighter choice",
  "gradient-modal-wash": "Behind a modal's header (Modal sets it)",
  "gradient-modal-wash-error": "Behind the header of an error modal (Modal sets it)",
  "gradient-modal-wash-warning": "Behind the header of a warning modal (Modal sets it)",
};
/* The eight avatar colours share one job. */
const jobOf = (name: string) => JOB[name] ?? (name.startsWith("gradient-avatar-") ? "Behind a person's letter in an Avatar, picked from the name (Avatar sets it)" : "");

const usageCode = `import { MemberSummary } from "@/components/ui/member-summary";

// The member summary draws the brand gradient itself: never restyle it.
<MemberSummary name="Julie Ineza" status={{ label: "Medical cover active", tone: "success" }} facts={facts} />

// A promotional card: the PromoCard draws the brand gradient; its one action is on-brand.
<PromoCard
  size="banner"
  title="Save for your retirement"
  description="Join the voluntary scheme from 500 RWF a month."
  action={<Button variant="on-brand">Join the scheme</Button>}
/>`;

const cssCode = `.sign-in-panel {
  background-image: var(--rssb-gradient-brand-deep);
  color: var(--rssb-text-on-primary);
}`;

export default function GradientsPage() {
  const tokens = ((rssb() as unknown as { gradient?: { tokens: GradientToken[] } }).gradient?.tokens ?? []) as GradientToken[];
  return (
    <FoundationPage
      href="/foundations/gradients"
      title="Gradients"
      lead="The gradients of the RSSB member portal and eight avatar colours, each eased so the fade has no visible end. Each has one job: a brand surface under white text, the main button's fill, a wash that fades into the surface under dark text, or a person's colour in an Avatar."
      families={[
        {
          id: "gradients",
          title: "Gradients",
          description: (
            <>
              Each swatch is drawn with its token in the current theme. The class is <Code>bg-</Code> and the token name (
              <Code>bg-gradient-brand</Code>); in CSS, <Code>var(--rssb-gradient-brand)</Code>.
            </>
          ),
          content: (
            <>
            {/* Below md the gradients stack, one block each (name, swatch, colours, job): the table needs 640. */}
            <ul className="m-0 flex list-none flex-col gap-24 p-0 md:hidden">
              {tokens.map((t) => (
                <li key={t.name} className="flex min-w-0 flex-col gap-8">
                  <div aria-hidden="true" className="h-48 w-full rounded-md border border-default" style={{ backgroundImage: `var(${cssVar(t.name)})` }} />
                  <Code>{t.name}</Code>
                  <p className="m-0">{jobOf(t.name)}</p>
                  <div className="flex min-w-0 flex-col gap-4 break-all">
                    <span>
                      Light: <Code>{t.value.light}</Code>
                    </span>
                    <span>
                      Dark: <Code>{t.value.dark === t.value.light ? "the same" : t.value.dark}</Code>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
            <DocTable
              caption="Gradient tokens"
              columns={[
                { label: "Gradient and its colours", width: "48%" },
                { label: "Job", width: "30%" },
                { label: "Text on it", width: "22%" },
              ]}
              rows={tokens.map((t) => ({
                key: t.name,
                cells: [
                  /* The swatch, the name and the colours stacked in one cell, so the long colour strings wrap
                     under the name and the table never scrolls sideways at 390. */
                  <div key="s" className="flex min-w-0 flex-col gap-8">
                    <div aria-hidden="true" className="h-48 w-full rounded-md border border-default" style={{ backgroundImage: `var(${cssVar(t.name)})` }} />
                    <Code>{t.name}</Code>
                    <div className="flex min-w-0 flex-col gap-4 break-all">
                      <span>
                        Light: <Code>{t.value.light}</Code>
                      </span>
                      <span>
                        Dark: <Code>{t.value.dark === t.value.light ? "the same" : t.value.dark}</Code>
                      </span>
                      {t.ease ? <span className="break-words">Eased ({t.ease.curve}{t.ease.extent ? `, to ${t.ease.extent}` : ""}{t.ease.end ? `, ending in ${t.ease.end}` : ""})</span> : null}
                    </div>
                  </div>,
                  jobOf(t.name),
                  <span key="x">
                    {(t.text ?? []).map((n, i) => (
                      <span key={n}>
                        {i ? ", " : ""}
                        <Code>{n}</Code>
                      </span>
                    ))}
                    {t.decorative?.length ? (
                      <>
                        <Code>{t.decorative[0]}</Code> (decorative)
                      </>
                    ) : null}
                    {t.marks?.length ? (
                      <>
                        ; focus ring <Code>{t.marks[0]}</Code>
                      </>
                    ) : null}
                  </span>,
                ],
              }))}
            />
            </div>
            </>
          ),
        },
        {
          id: "where",
          title: "Where a gradient goes",
          description: "A gradient is a surface with a job, never decoration. These are its only places.",
          content: (
            <ul className="prose-ul">
              <li><p className="contents">
                The member summary at the top of a member&apos;s home: <Code>gradient-brand</Code>, every word in{" "}
                <Code>text-on-primary</Code>. The <Code>MemberSummary</Code> draws it.
              </p></li>
              <li><p className="contents">
                The promo card, in the side menu or as a banner in the page: <Code>gradient-brand</Code>, with one{" "}
                <Code>on-brand</Code> Button. The <Code>PromoCard</Code> draws it.
              </p></li>
              <li><p className="contents">
                The brand panel of a sign-in or sign-up page, beside the form: <Code>gradient-brand-deep</Code>.
              </p></li>
              <li><p className="contents">
                The intro strip of a landing page, optional: <Code>gradient-wash</Code> under <Code>text-primary</Code>, or no
                gradient.
              </p></li>
              <li><p className="contents">
                The main button: <Code>gradient-action</Code>. The primary Button draws it over a solid fallback; never paint
                it yourself.
              </p></li>
              <li><p className="contents">
                A person&apos;s letter in an Avatar: one of the eight <Code>gradient-avatar-*</Code>, under a white letter (
                <Code>text-on-avatar</Code>, decorative). The Avatar picks it from the name, so the same person always has the same
                colour; never choose one or use it anywhere else.
              </p></li>
              <li><p className="contents">
                A modal&apos;s header: <Code>gradient-modal-wash</Code>, amber (<Code>gradient-modal-wash-warning</Code>) on a warning
                tone, red (<Code>gradient-modal-wash-error</Code>) on an error tone. The Modal sets it; never add it yourself.
              </p></li>
            </ul>
          ),
        },
        {
          id: "donts",
          title: "Don'ts",
          content: (
            <ul className="prose-ul">
              <li><p className="contents">
                One gradient surface in the content panel, and at most the side menu&apos;s promo card beside it. On the member home
                it is the member summary: no promo banner beside it (<Code>global/two-gradients</Code>).
              </p></li>
              <li><p className="contents">Never on the Top bar, a table, a field, a card that holds a list, or text; on a button only through the primary Button. An Avatar in a table cell is not the table: it draws its own colour.</p></li>
              <li><p className="contents">
                Never a gradient written by hand (<Code>linear-gradient()</Code>, <Code>radial-gradient()</Code>, a Tailwind
                gradient class): <Code>npm run lint:usage</Code> flags it (<Code>hand-gradient</Code>).
              </p></li>
              <li><p className="contents">
                Never grey or coloured text on a brand gradient: only <Code>text-on-primary</Code>, which keeps 4.5:1 on every
                stop. Its action is the <Code>on-brand</Code> Button and a quiet control <Code>on-brand-ghost</Code>, both with
                the white focus ring.
              </p></li>
              <li><p className="contents">
                Never secondary text in the tinted top of a wash: <Code>text-secondary</Code> is 3.85:1 on its lavender stop.
                The title sits there; the rest sits below, where the wash has become the surface.
              </p></li>
            </ul>
          ),
        },
        {
          id: "same-as-figma",
          title: "Same as Figma",
          description: "Every gradient keeps the member portal's colours; the fade is eased so it has no visible end. Checked by npm run validate:tokens from the same data.",
          content: <FigmaParityTable family="gradient" caption="Gradients: ours and Figma's" />,
        },
      ]}
      usage={{
        intro: (
          <>
            In markup, use the component that owns the gradient (MemberSummary, PromoCard, Modal, the primary Button) or the class on the one surface its job
            names. In CSS, read the variable. Every word on a brand gradient is <Code>text-on-primary</Code>.
          </>
        ),
        blocks: [
          { path: "/app/tokens.css", lang: "css", code: tokenExcerpt(tokens.map((t) => cssVar(t.name)), { dark: true }) },
          { path: "/app/promo-card.tsx", lang: "tsx", code: usageCode },
          { path: "/components/sign-in.css", lang: "css", code: cssCode },
        ],
      }}
    />
  );
}
