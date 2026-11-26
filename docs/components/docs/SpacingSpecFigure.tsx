import type { CSSProperties, ReactNode } from "react";
import { hasToken, px, tokenValue } from "@/lib/tokens";
import { Chip } from "./DocTable";
import { componentToken, specAlias, specLabel } from "./SizeSpecTable";

export type SpecPart =
  | { kind: "padding" }
  | { kind: "gap" }
  | { kind: "icon"; icon: ReactNode }
  | { kind: "label"; text: string };

const NAMES: Record<SpecPart["kind"], string> = { padding: "Padding x", gap: "Gap", icon: "Icon", label: "Text" };
const PROP: Record<SpecPart["kind"], string> = { padding: "padding-x", gap: "gap", icon: "icon", label: "font-size" };

/** Horizontal dimension line with end ticks. */
function HLine() {
  return (
    <span aria-hidden="true" className="relative block h-8 w-full border-x border-accent-text">
      <span className="absolute inset-x-0 top-1/2 h-1 bg-accent-text" />
    </span>
  );
}
/** Vertical dimension line with end ticks. */
function VLine() {
  return (
    <span aria-hidden="true" className="relative block h-full w-8 border-y border-accent-text">
      <span className="absolute inset-y-0 left-1/2 w-1 bg-accent-text" />
    </span>
  );
}

/**
 * Spacing spec figure (designed for gap-fill P8; neither reference has one).
 * An inline component drawn at `scale`× inside an AlignUI preview pane
 * (radius 20, 1px ring, padding 40, min-height 256). Hatched areas are
 * padding and gap; each measurement is labelled with its scale token in a code
 * chip, alternating above and below so labels never collide. Height sits to the
 * left; radius is a dashed arc on the trailing top corner with a leader to its chip. Every length is
 * calc(var(--{component}-{size}-{prop}) × scale), so the drawing is the tokens.
 */
export function SpacingSpecFigure({
  component,
  size,
  sizeLabel,
  parts,
  scale = 4,
}: {
  component: string;
  size: string;
  sizeLabel: string;
  parts: SpecPart[];
  scale?: number;
}) {
  const t = (prop: string) => `var(${componentToken(component, size, prop)})`;
  const k = (prop: string) => `calc(${t(prop)} * var(--spec-k))`;
  // Columns: height callout | one per part | radius callout.
  const cols = ["auto", ...parts.map((p) => (p.kind === "label" ? "auto" : k(PROP[p.kind]))), "auto"];

  const description = [
    `${sizeLabel} ${component} drawn at ${scale} times size.`,
    `Height ${specLabel(component, size, "height").replace(" · ", ", ")} px.`,
    ...parts
      .filter((p, i, a) => p.kind !== "padding" || a.findIndex((q) => q.kind === "padding") === i)
      .map((p) => `${NAMES[p.kind]} ${specLabel(component, size, PROP[p.kind], p.kind === "label" ? "text" : "length").replace(" · ", ", ")}${p.kind === "label" ? "" : " px"}.`),
    `Radius ${specAlias(component, size, "radius")}, ${px(tokenValue(componentToken(component, size, "radius")))} px.`,
  ].join(" ");

  return (
    <figure className="mt-24 flex min-h-preview-min flex-col items-center justify-center gap-24 rounded-3xl bg-surface p-40 ring-1 ring-inset ring-border">
      <div role="region" aria-label={`${sizeLabel} ${component} spacing figure`} tabIndex={0} className="max-w-full overflow-x-auto rounded-docs-sm">
        <div
          role="img"
          aria-label={description}
          className="mx-auto grid w-max items-center px-24 py-4"
          style={{ "--spec-k": scale, gridTemplateColumns: cols.join(" ") } as CSSProperties}
        >
          {/* Row 2: the component body behind its zones */}
          <div
            className="bg-accent-subtle ring-1 ring-inset ring-accent-border"
            style={{ gridColumn: `2 / ${parts.length + 2}`, gridRow: 2, height: k("height"), borderRadius: k("radius") }}
          />
          {/* Height dimension, left of the body */}
          <div className="flex items-center gap-8 pr-12" style={{ gridColumn: 1, gridRow: 2, height: k("height") }}>
            <Chip>{specAlias(component, size, "height")}</Chip>
            <VLine />
          </div>
          {parts.map((p, i) => {
            const col = i + 2;
            const below = i % 2 === 1;
            const chip = <Chip>{specAlias(component, size, PROP[p.kind])}</Chip>;
            return (
              <div key={i} className="contents">
                <div
                  className={below ? "flex flex-col items-center gap-4 pt-8" : "flex flex-col items-center gap-4 pb-8"}
                  style={{ gridColumn: col, gridRow: below ? 3 : 1 }}
                >
                  {below ? (
                    <>
                      <HLine />
                      {chip}
                    </>
                  ) : (
                    <>
                      {chip}
                      <HLine />
                    </>
                  )}
                </div>
                <div className="relative flex items-center justify-center" style={{ gridColumn: col, gridRow: 2, height: k("height") }}>
                  {(p.kind === "padding" || p.kind === "gap") && (
                    // The first and last zones take the body's outer corner radius, so the
                    // hatching stays inside the rounded shape (padding is wider than the radius).
                    <span
                      aria-hidden="true"
                      className="spec-hatch absolute inset-0"
                      style={{
                        ...(i === 0 && { borderTopLeftRadius: k("radius"), borderBottomLeftRadius: k("radius") }),
                        ...(i === parts.length - 1 && { borderTopRightRadius: k("radius"), borderBottomRightRadius: k("radius") }),
                      }}
                    />
                  )}
                  {p.kind === "icon" && (
                    <span
                      className="flex items-center justify-center border border-dashed border-accent-text text-accent-text [&_svg]:size-full"
                      style={{ width: k("icon"), height: k("icon") }}
                    >
                      {p.icon}
                    </span>
                  )}
                  {p.kind === "label" && (
                    <span
                      className="whitespace-nowrap font-medium tracking-label text-accent-text"
                      style={{
                        fontSize: k("font-size"),
                        lineHeight: k("line-height"),
                        ...(hasToken(`--${component}-${size}-font-weight`) && { fontWeight: t("font-weight") }),
                      }}
                    >
                      {p.text}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {/* Radius: a dashed arc traces the trailing top corner, and a leader runs
              from the arc's 45° point (r·(1 − 1/√2) in from both edges) to the chip. */}
          <div
            className="relative flex items-start self-stretch pl-12"
            style={{ gridColumn: parts.length + 2, gridRow: 2, "--r": k("radius"), "--r45": `calc(var(--r) * 0.2929)` } as CSSProperties}
          >
            <span
              aria-hidden="true"
              className="absolute top-0 border-r border-t border-dashed border-accent-text"
              style={{ left: "calc(-1 * var(--r))", width: "var(--r)", height: "var(--r)", borderTopRightRadius: "var(--r)" }}
            />
            <span
              aria-hidden="true"
              className="absolute h-1 bg-accent-text"
              style={{ left: "calc(-1 * var(--r45))", top: "var(--r45)", width: "calc(var(--r45) + var(--space-12))" }}
            />
            <span
              aria-hidden="true"
              className="absolute size-6 rounded-full bg-accent-text"
              style={{ left: "calc(-1 * var(--r45) - var(--space-3))", top: "calc(var(--r45) - var(--space-3) + var(--border-width) / 2)" }}
            />
            {/* Chip (28 tall) centred on the leader. */}
            <span className="relative" style={{ marginTop: "calc(var(--r45) + var(--border-width) / 2 - var(--space-14))" }}>
              <Chip>{specAlias(component, size, "radius")}</Chip>
            </span>
          </div>
        </div>
      </div>
      <figcaption className="text-center font-mono text-xs text-text-muted md:text-sm">
        {sizeLabel} at {scale}×. Hatched areas are spacing; each chip names its token.
      </figcaption>
    </figure>
  );
}
