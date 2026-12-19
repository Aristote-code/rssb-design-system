import { cssVar, rssb, type TypeGroup } from "@/lib/rssb";
import { Chip } from "./DocTable";

const WEIGHT: Record<number, string> = { 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold" };
const px = (v: string) => String(parseFloat(v));

/** Sample text by size: a word for display sizes, a phrase for headings, a sentence for body. */
export function sample(size: number) {
  if (size >= 90) return "Pension";
  if (size >= 32) return "Your contributions";
  if (size >= 18) return "Your pension is paid every month.";
  return "Your pension is paid every month from the age of 60, by bank transfer or mobile money.";
}

/**
 * Every text style in a tokens.json group, rendered at its real size from the
 * --rssb-type-{style}-* variables. Rows sit in one horizontally scrollable,
 * keyboard-focusable region so the large sizes do not squash on narrow screens.
 */
export function TypeSpecimens({ group }: { group: TypeGroup }) {
  const family = `var(${cssVar(`font-${group.family}`)})`;
  return (
    <div
      role="region"
      aria-label={`${group.name} text styles`}
      tabIndex={0}
      className="mt-24 overflow-x-auto rounded-docs-sm border border-border"
    >
      <ul className="min-w-table-min divide-y divide-border">
        {group.styles.map((s) => {
          const v = (p: string) => `var(${cssVar(`type-${s.name}-${p}`)})`;
          return (
            <li key={s.name} className="px-16 py-16 md:px-24 md:py-22">
              <div className="flex flex-wrap items-center gap-x-12 gap-y-8">
                <Chip>{s.name}</Chip>
                <span className="font-mono text-xs text-text-muted md:text-sm">
                  {px(s.fontSize)}/{px(s.lineHeight)} · {WEIGHT[s.fontWeight] ?? s.fontWeight} {s.fontWeight}
                </span>
              </div>
              <p
                className="mt-12 text-text-strong"
                style={{ fontFamily: family, fontSize: v("size"), lineHeight: v("line-height"), fontWeight: v("weight"), letterSpacing: 0 }}
              >
                {sample(parseFloat(s.fontSize))}
              </p>
              <p className="mt-12 text-sm tracking-label text-text md:text-md md:tracking-body">{s.usage}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The typefaces: each font with its weights rendered, its family stack and its source. */
export function Typefaces() {
  const { fonts, families } = rssb().type;
  const famFor = (i: number) => (i === 0 ? "sans" : "mono");
  return (
    <div className="mt-24 grid gap-16 md:grid-cols-2">
      {fonts.map((f, i) => (
        <div key={f.name} className="rounded-docs-lg border border-border bg-surface p-16 md:p-24">
          <p className="text-sm font-medium text-text-strong md:text-md">{f.family}</p>
          <p className="mt-4 font-mono text-xs text-text-muted md:text-sm">{families[famFor(i)]}</p>
          <ul className="mt-16 flex flex-col gap-8" aria-label={`${f.family} weights`}>
            {f.weights.map((w) => (
              <li
                key={w}
                className="text-text-strong"
                style={{
                  fontFamily: `var(${cssVar(`font-${famFor(i)}`)})`,
                  fontWeight: w,
                  fontSize: `var(${cssVar("type-feature-standard-size")})`,
                  lineHeight: `var(${cssVar("type-feature-standard-line-height")})`,
                }}
              >
                {WEIGHT[w]} {w} · Aa Bb 0123
              </li>
            ))}
          </ul>
          <p className="mt-16 text-sm tracking-label text-text">{f.usage}</p>
          <p className="mt-8 text-sm tracking-label text-text-muted">{f.source}</p>
        </div>
      ))}
    </div>
  );
}
