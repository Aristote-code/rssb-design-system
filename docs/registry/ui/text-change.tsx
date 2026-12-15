/**
 * RSSB Text change: a text before and after an edit, with the words that changed marked, so a
 * reviewer sees at once what someone changed (an edited message, a corrected address, a reworded
 * note). The whole text stays readable; only the changed words are marked. Removed words, in the
 * text before, are a <del> in text-error, struck through, on a bg-error-subtle fill; added words, in
 * the text after, an <ins> in text-success on a bg-success-subtle fill, never underlined (an
 * underline reads as a link). Colour is never the only sign: the strike, the fill and its label
 * ("Before" / "After") say which is which, and screen readers hear "removed:" and "added:".
 *
 * The comparison is word by word (the longest common run of words, so moved words read as removed
 * and added); spaces between two changed words belong to the change, so one rewritten phrase is one
 * mark. `show` picks the text before, the text after, or both one above the other with their labels.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+
 * and the cn helper. Style with RSSB preset classes only: every colour, size and space is a token.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

export type TextChangeShow = "before" | "after" | "both";

/** The words of the component, for translation: the labels in `show="both"`, and what screen readers hear before a change. */
export type TextChangeText = { before: string; after: string; removed: string; added: string };

export const defaultTextChangeText: TextChangeText = { before: "Before", after: "After", removed: "removed:", added: "added:" };

/**
 * Colour classes per mark, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name: text-error and text-success on their subtle fills, 4.5:1 and up in
 * both themes.
 */
const colours = {
  removed: {
    bg: "bg-error-subtle",
    fg: "text-error",
    border: "border-transparent",
  },
  added: {
    bg: "bg-success-subtle",
    fg: "text-success",
    border: "border-transparent",
  },
};

// A fill with a little room at the sides; cloned on each line when a change wraps.
const mark = "rounded-sm px-4 py-2 box-decoration-clone";

type Piece = { text: string; change?: "removed" | "added" };

/** Splits a text into words and the spaces after them: "a  b" -> ["a", "  ", "b"]. */
const tokens = (text: string) => text.split(/(\s+)/).filter((t) => t !== "");
const isSpace = (t: string) => /^\s+$/.test(t);

/**
 * The two texts as pieces: the text before with its removed words, the text after with its added
 * words. Word by word, by the longest common subsequence of words; runs of changed words (and the
 * spaces between them) are joined into one piece.
 */
export function compareTexts(before: string, after: string): { before: Piece[]; after: Piece[] } {
  const a = tokens(before);
  const b = tokens(after);
  const aw = a.map((t, i) => ({ t, i })).filter((x) => !isSpace(x.t));
  const bw = b.map((t, i) => ({ t, i })).filter((x) => !isSpace(x.t));
  // Longest common subsequence of the words.
  const n = aw.length;
  const m = bw.length;
  const L: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = aw[i].t === bw[j].t ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const keepA = new Set<number>();
  const keepB = new Set<number>();
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (aw[i].t === bw[j].t) {
      keepA.add(aw[i].i);
      keepB.add(bw[j].i);
      i++;
      j++;
    } else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  const pieces = (list: string[], keep: Set<number>, change: "removed" | "added"): Piece[] => {
    const changed = list.map((t, i) => !isSpace(t) && !keep.has(i));
    // A space between two changed words is part of the change.
    const inChange = list.map((t, i) => changed[i] || (isSpace(t) && changed[i - 1] === true && changed[i + 1] === true));
    const out: Piece[] = [];
    list.forEach((t, i) => {
      const c = inChange[i] ? change : undefined;
      const last = out[out.length - 1];
      if (last && last.change === c) last.text += t;
      else out.push({ text: t, change: c });
    });
    return out;
  };
  return { before: pieces(a, keepA, "removed"), after: pieces(b, keepB, "added") };
}

function Marked({ pieces, text }: { pieces: Piece[]; text: TextChangeText }) {
  return (
    <>
      {pieces.map((p, i) =>
        p.change === "removed" ? (
          <del key={i} data-part="removed" className={cn(mark, "line-through decoration-current", colours.removed.bg, colours.removed.fg)}>
            <span className="sr-only">{text.removed} </span>
            {p.text}
          </del>
        ) : p.change === "added" ? (
          <ins key={i} data-part="added" className={cn(mark, "no-underline", colours.added.bg, colours.added.fg)}>
            <span className="sr-only">{text.added} </span>
            {p.text}
          </ins>
        ) : (
          <React.Fragment key={i}>{p.text}</React.Fragment>
        ),
      )}
    </>
  );
}

export type TextChangeProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The text before the edit. */
  before: string;
  /** The text after the edit. */
  after: string;
  /** "before": the text before, its removed words marked. "after": the text after, its added words marked. "both" (default): both, one above the other, each under its label. */
  show?: TextChangeShow;
  /** The component's words, for translation: { before, after, removed, added }. */
  text?: Partial<TextChangeText>;
};

/** A text before and after an edit, with only the changed words marked: removed words struck through in text-error on bg-error-subtle, added words in text-success on bg-success-subtle. */
export const TextChange = React.forwardRef<HTMLDivElement, TextChangeProps>(function TextChange({ before, after, show = "both", text: textProp, className, ...props }, ref) {
  const text = { ...defaultTextChangeText, ...textProp };
  const parts = React.useMemo(() => compareTexts(before, after), [before, after]);
  const para = "m-0 break-words text-caption-regular text-primary";
  return (
    <div ref={ref} data-rssb="text-change" data-show={show} {...props} className={cn("flex flex-col gap-16", className)}>
      {show !== "after" ? (
        <div data-part="before" className="flex flex-col gap-4">
          {show === "both" ? <p className="m-0 text-caption-medium text-secondary">{text.before}</p> : null}
          <p className={para}>
            <Marked pieces={parts.before} text={text} />
          </p>
        </div>
      ) : null}
      {show !== "before" ? (
        <div data-part="after" className="flex flex-col gap-4">
          {show === "both" ? <p className="m-0 text-caption-medium text-secondary">{text.after}</p> : null}
          <p className={para}>
            <Marked pieces={parts.after} text={text} />
          </p>
        </div>
      ) : null}
    </div>
  );
});
