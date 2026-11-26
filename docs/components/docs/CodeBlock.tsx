import { cn } from "@/lib/cn";

export type Lang = "tsx" | "bash" | "css";

const TOKEN =
  /(?<comment>\/\/.*$|\/\*.*?\*\/)|(?<string>'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(?<tag><\/?[A-Z][\w.]*)|(?<keyword>\b(?:import|from|export|default|function|return|const|let|type|interface|extends|as|async|await|if|else|new|true|false|null|undefined)\b)|(?<cmd>^(?:npm|pnpm|yarn|npx)\b)/g;

const CLASS: Record<string, string> = {
  comment: "text-code-comment",
  string: "text-code-string",
  tag: "text-code-component",
  keyword: "text-code-keyword",
  cmd: "text-code-keyword",
};

/** Tiny highlighter: enough to tell keywords, strings, comments and components apart. */
function highlight(line: string, lang: Lang) {
  if (lang === "css") return [<span key="0">{line}</span>];
  const out: React.ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of line.matchAll(TOKEN)) {
    const kind = Object.entries(m.groups ?? {}).find(([, v]) => v !== undefined)?.[0];
    if (!kind || (kind === "cmd" && lang !== "bash")) continue;
    const start = m.index ?? 0;
    if (start > last) out.push(<span key={k++}>{line.slice(last, start)}</span>);
    if (kind === "tag") {
      const slash = m[0].startsWith("</") ? "</" : "<";
      out.push(<span key={k++}>{slash}</span>);
      out.push(
        <span key={k++} className={CLASS.tag}>
          {m[0].slice(slash.length)}
        </span>,
      );
    } else {
      out.push(
        <span key={k++} className={CLASS[kind]}>
          {m[0]}
        </span>,
      );
    }
    last = start + m[0].length;
  }
  if (last < line.length) out.push(<span key={k++}>{line.slice(last)}</span>);
  return out;
}

type Props = {
  code: string;
  lang?: Lang;
  /** Show the 52 px line-number gutter (reference: right-aligned, muted). */
  lineNumbers?: boolean;
  label: string;
  className?: string;
  style?: React.CSSProperties;
};

/**
 * White code surface: radius 11, shadow-xs, max height 600, scrolls.
 * Awaiting component: chrome until RSSB has a code block component.
 */
export function CodeBlock({ code, lang = "tsx", lineNumbers = true, label, className, style }: Props) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn("max-h-code-max overflow-auto rounded-docs-lg bg-surface shadow-xs", className)}
      style={style}
    >
      <pre className="min-w-max py-20 pr-20 font-mono text-code-sm text-code-plain md:text-code md:leading-[var(--leading-md)]">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="flex">
              {lineNumbers ? (
                <span aria-hidden="true" className="mr-16 inline-block w-36 shrink-0 select-none text-right text-code-line">
                  {i + 1}
                </span>
              ) : (
                <span aria-hidden="true" className="inline-block w-16 shrink-0" />
              )}
              <span className="whitespace-pre">{line ? highlight(line, lang) : " "}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
