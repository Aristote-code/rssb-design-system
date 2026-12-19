import type { Metadata } from "next";
import { Fragment } from "react";
import { DocPage } from "@/components/docs/DocPage";
import type { TocItem } from "@/components/docs/OnThisPage";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";
import { parseInline, readChangelog, releaseId } from "@/lib/changelog";

export const metadata: Metadata = { title: "Changelog" };

/* The page is CHANGELOG.md at the repository root (lib/changelog.ts): edit the file, never this page. */

/** One line of the file's inline markdown. A span, so the markdown twin keeps it one paragraph. */
function Text({ md }: { md: string }) {
  return (
    <span>
      {parseInline(md).map((p, i) =>
        p.kind === "code" ? (
          <Code key={i}>{p.text}</Code>
        ) : p.kind === "strong" ? (
          <strong key={i} className="font-semibold text-text-strong">
            {p.text}
          </strong>
        ) : p.kind === "link" ? (
          <a key={i} href={p.href} className="prose-a">
            {p.text}
          </a>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </span>
  );
}

export default function ChangelogPage() {
  const log = readChangelog();
  const toc: TocItem[] = log.releases.map((r) => ({ id: releaseId(r.version), title: r.version, level: 2 }));
  return (
    <DocPage href="/changelog" toc={toc} measure="prose">
      <PageHeader title="Changelog" lead={log.intro[0] ? <Text md={log.intro[0]} /> : undefined} />
      <div className="md:pt-20">
        {log.intro.slice(1).map((p, i) => (
          <P key={i}>
            <Text md={p} />
          </P>
        ))}
        {log.releases.map((r) => {
          const id = releaseId(r.version);
          return (
            <section key={id} aria-labelledby={id}>
              <H2 id={id}>
                {r.version}
                {r.date ? <span className="font-regular text-text-muted"> · {r.date}</span> : null}
              </H2>
              {r.paragraphs.map((p, i) => (
                <P key={i}>
                  <Text md={p} />
                </P>
              ))}
              {r.sections.map((s) => (
                <Fragment key={s.title}>
                  <H3 id={`${id}-${s.title.toLowerCase().replace(/\W+/g, "-")}`}>{s.title}</H3>
                  {s.paragraphs.map((p, i) => (
                    <P key={i}>
                      <Text md={p} />
                    </P>
                  ))}
                  {s.items.length > 0 && (
                    <ul className="prose-ul">
                      {s.items.map((it, i) => (
                        <li key={i}>
                          <Text md={it} />
                        </li>
                      ))}
                    </ul>
                  )}
                </Fragment>
              ))}
            </section>
          );
        })}
      </div>
    </DocPage>
  );
}
