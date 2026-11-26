import { Fragment, type ReactNode } from "react";
import { DocPage } from "./DocPage";
import { SourceBlock } from "./SourceBlock";
import type { Lang } from "./CodeBlock";
import { TokenGrid, type Token, type TokenKind } from "./TokenGrid";
import { P, PageHeader } from "./Typography";

/** A family: either a token card grid (`tokens`) or custom `content` (scale table, mapping table). */
export type Family = { id: string; title: string; description?: ReactNode; tokens?: Token[]; content?: ReactNode };

/** Foundation "Usage" section (gap-fill P4): paragraphs, then source blocks (token file excerpt, usage snippet). */
export type FoundationUsage = {
  intro: ReactNode | ReactNode[];
  blocks: { path: string; code: string; lang?: Lang; /** Paragraph shown before this block. */ before?: ReactNode }[];
};

const h2 = "text-xl font-semibold tracking-heading text-text-strong";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={h2}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * Foundation template (reference: /foundation/color): eyebrow, H1, lead, divider,
 * then families separated by a bleeding 1px rule. Full width, no rail.
 * After the families: optional "Usage" (P4), behind the same rule.
 */
export function FoundationPage({
  href,
  title,
  lead,
  kind = "colour",
  families,
  usage,
}: {
  href: string;
  title: string;
  lead: string;
  kind?: TokenKind;
  families: Family[];
  usage?: FoundationUsage;
}) {
  const sections: { id: string; title: string; body: ReactNode }[] = families.map((f) => ({
    id: f.id,
    title: f.title,
    body: (
      <>
        {f.description && <p className="prose-p">{f.description}</p>}
        {f.tokens && <TokenGrid tokens={f.tokens} kind={kind} label={`${f.title} tokens`} />}
        {f.content}
      </>
    ),
  }));
  if (usage) {
    const intro = Array.isArray(usage.intro) ? usage.intro : [usage.intro];
    sections.push({
      id: "usage",
      title: "Usage",
      body: (
        <>
          {intro.map((p, i) => (
            <P key={i}>{p}</P>
          ))}
          {usage.blocks.map((b) => (
            <Fragment key={b.path}>
              {b.before && <P>{b.before}</P>}
              <SourceBlock path={b.path} code={b.code} lang={b.lang} />
            </Fragment>
          ))}
        </>
      ),
    });
  }

  return (
    <DocPage href={href}>
      <PageHeader eyebrow="Foundations" title={title} lead={lead} />
      <div className="mt-24 flex flex-col gap-48">
        {sections.map((s, i) => (
          <Fragment key={s.id}>
            {i > 0 && <div aria-hidden="true" className="h-1 bg-border lg:-mx-40" />}
            <Section id={s.id} title={s.title}>
              {s.body}
            </Section>
          </Fragment>
        ))}
      </div>
    </DocPage>
  );
}
