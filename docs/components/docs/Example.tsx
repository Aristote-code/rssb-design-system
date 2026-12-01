import type { ReactNode } from "react";
import { Callout } from "./Callout";
import { ComponentPreview } from "./ComponentPreview";
import { H3, P } from "./Typography";

/**
 * One example under the Examples H2 (gap-fill P3):
 * H3 → optional behaviour notes (AlignUI body p, mt 16) → optional accessibility
 * Callout (note tone) → AlignUI preview block (mt 16) → optional extra content.
 */
export function Example({
  id,
  title,
  notes,
  a11y,
  code,
  label,
  fullPage,
  children,
  after,
}: {
  id: string;
  title: string;
  /** Behaviour notes. Each array item is one paragraph. */
  notes?: ReactNode | ReactNode[];
  /** Hard accessibility requirement for this example, shown in a Callout. */
  a11y?: ReactNode;
  code: string;
  /** Accessible name of the preview, e.g. "Primary button". */
  label: string;
  /** A pattern's screen: its /screens address. The preview is drawn edge to edge, with "Open full page". */
  fullPage?: string;
  /** Preview content. */
  children: ReactNode;
  /** Rendered after the preview block (spec tables, figures). */
  after?: ReactNode;
}) {
  const paragraphs = notes === undefined ? [] : Array.isArray(notes) ? notes : [notes];
  return (
    <section aria-labelledby={id}>
      <H3 id={id}>{title}</H3>
      {paragraphs.map((n, i) => (
        <P key={i}>{n}</P>
      ))}
      {a11y && (
        <Callout title="Accessibility" label={`Accessibility: ${title}`}>
          {a11y}
        </Callout>
      )}
      <ComponentPreview code={code} label={label} fullPage={fullPage}>
        {children}
      </ComponentPreview>
      {after}
    </section>
  );
}
