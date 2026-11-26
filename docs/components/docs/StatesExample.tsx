import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Example } from "./Example";

export type StateItem = {
  /** State name, shown as the caption and announced with the control. */
  name: string;
  /** The component rendered in that state (hover, focus and pressed forced statically). */
  node: ReactNode;
};

/**
 * States example (gap-fill P2): one AlignUI preview block holding one column per
 * state, each with a caption in AlignUI's caption style (mono 14/20 muted,
 * 12/16 below 768). Columns are 16 apart (the preview's gap).
 * Each state is a <figure> named by its caption; the control inside also gets
 * the caption as its description, so focusing it announces the state.
 */
export function StatesExample({
  id,
  title = "States",
  notes,
  a11y,
  code,
  label,
  states,
}: {
  id: string;
  title?: string;
  notes?: ReactNode | ReactNode[];
  a11y?: ReactNode;
  code: string;
  label: string;
  states: StateItem[];
}) {
  return (
    <Example id={id} title={title} notes={notes} a11y={a11y} code={code} label={label}>
      <ul aria-label={label} className="flex flex-wrap items-end justify-center gap-x-16 gap-y-22">
        {states.map((s) => {
          const capId = `${id}-state-${s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
          const node = isValidElement(s.node)
            ? cloneElement(s.node as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": capId })
            : s.node;
          return (
            <li key={s.name}>
              <figure aria-labelledby={capId} className="flex flex-col items-center gap-12">
                {node}
                <figcaption id={capId} className="font-mono text-xs text-text-muted md:text-sm">
                  {s.name}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </Example>
  );
}
