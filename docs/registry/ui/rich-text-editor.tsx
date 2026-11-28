"use client";

/**
 * RSSB RichTextEditor: a small editor for formatted notes: a claims officer's comment on a claim,
 * a note on a member's file, the reason for a decision. Bold, italic, bulleted and numbered lists
 * and links; the product gets clean HTML. Plain text with no formatting is a Textarea.
 *
 *   label     the field label above (FieldLabel, "(Optional)" when not required)
 *   toolbar   role="toolbar" (one tab stop, arrows move): Bold, Italic (Button ghost sm, icon
 *             only, aria-pressed), List and Numbered (ghost sm, words), Link (icon). A pressed
 *             button is filled bg-muted and its icon bold, as DESIGN.md marks an active state
 *   box       the field box (bg-surface, border-soft, shadow-control, radius-md; hover and focus
 *             border-primary, focus ring; error border-error), at least `rows` lines tall
 *   link row  under the toolbar while a link is added: an Input for the address, Apply and Remove
 *   message   the hint (or the error) at the start of the line under the box, the count
 *             ("880/1,000") at its end, as Textarea
 *
 * How it edits: a contenteditable box whose formatting is done by this file on the DOM (Range and
 * Selection), not by document.execCommand, which is deprecated and differs between browsers. Bold
 * and italic wrap or unwrap the selected text nodes in <strong> and <em>; lists turn the selected
 * paragraphs into <li> of one <ul> or <ol> and back; Enter on an empty list item leaves the list.
 * Pasting inserts plain text. Undo and redo (Ctrl or Cmd + Z, Shift + Z or Y) use the editor's own
 * history, since the browser's cannot follow DOM changes. Output is sanitised to p, ul, ol, li,
 * strong, em, a (http, https, mailto, tel) and br; anything else is dropped to its text.
 *
 * characterLimit is soft, as Textarea's: the count turns text-error and the box border-error past
 * it; the product refuses an over-limit note on submit.
 *
 * Anatomy from Untitled UI's text editors (the toolbar of 32 icon buttons above the box, the
 * box as a textarea, "964 characters left" under it), measured in docs/_review/d11/measurements.md.
 *
 * Needs: field.tsx, button.tsx, input.tsx, icon.tsx and icon-data.ts, the RSSB tokens (tokens.css)
 * and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { FieldError, FieldHint, FieldLabel, useFieldText } from "./field";
import { Icon } from "./icon";
import { Input } from "./input";

/** Every word the RichTextEditor says. English by default; pass the translations. */
export type RichTextEditorText = {
  toolbar: string;
  bold: string;
  italic: string;
  /** The visible words of the list buttons (the free icon set has no list icons). */
  bulletList: string;
  numberedList: string;
  /** Their names for screen readers. */
  bulletListLabel: string;
  numberedListLabel: string;
  link: string;
  linkAddress: string;
  linkHint: string;
  applyLink: string;
  removeLink: string;
  cancel: string;
  /** Under the link field when the address is not a web, email or phone address. */
  badLink: string;
  /** Under the link field when nothing is selected. */
  selectFirst: string;
};

export const defaultRichTextEditorText: RichTextEditorText = {
  toolbar: "Formatting",
  bold: "Bold",
  italic: "Italic",
  bulletList: "List",
  numberedList: "Numbered",
  bulletListLabel: "Bulleted list",
  numberedListLabel: "Numbered list",
  link: "Link",
  linkAddress: "Link address",
  linkHint: "A web address, or an email address",
  applyLink: "Add link",
  removeLink: "Remove link",
  cancel: "Cancel",
  badLink: "Enter a web address such as rssb.rw, or an email address",
  selectFirst: "Select the words to link first",
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs.
 *   box       the editing box: the field box at rest, hover edge, disabled
 *   invalid   the box in error or over the limit
 *   pressed   a toolbar button whose format is on at the caret
 *   link      a link in the text
 *   placeholder  the words in the empty box
 *   count     the count, and over the limit
 */
const colours = {
  box: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-soft",
    bgDisabled: "bg-subtle",
    fgDisabled: "text-neutral-disabled",
    borderDisabled: "border-soft-disabled",
  },
  invalid: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-error",
  },
  pressed: {
    bg: "bg-muted",
    fg: "text-primary",
  },
  link: {
    bg: "bg-surface",
    fg: "text-link",
  },
  placeholder: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  count: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  countOver: {
    bg: "bg-surface",
    fg: "text-error",
  },
};

/* ---- HTML in and out -------------------------------------------------------------------------- */

const INLINE: Record<string, string> = { STRONG: "strong", B: "strong", EM: "em", I: "em", A: "a", BR: "br" };
const BLOCK: Record<string, string> = { P: "p", DIV: "p", UL: "ul", OL: "ol", LI: "li" };

/* Elements whose content is never text people wrote: dropped with everything inside. */
const DROP = new Set(["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT", "IFRAME", "OBJECT", "SVG", "MATH", "HEAD", "TITLE"]);

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A link address made safe, or null: http(s), mailto and tel only; a bare domain gets https://. */
export function safeHref(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) {
    try {
      const u = new URL(v);
      return ["http:", "https:", "mailto:", "tel:"].includes(u.protocol) ? u.href : null;
    } catch {
      return null;
    }
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v)) return `https://${v}`;
  return null;
}

/** The editor's DOM as clean HTML: only the allowed tags, attributes and schemes; empty is "". */
export function serializeRichText(root: Node): string {
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return escapeHtml((node.textContent ?? "").replace(/\u200b/g, "").replace(/\u00a0/g, " "));
    if (node.nodeType !== Node.ELEMENT_NODE || DROP.has((node as Element).tagName.toUpperCase())) return "";
    const el = node as HTMLElement;
    const inner = Array.from(el.childNodes).map(walk).join("");
    const tag = INLINE[el.tagName] ?? BLOCK[el.tagName];
    if (!tag) return inner;
    if (tag === "br") return "<br>";
    if (tag === "a") {
      const href = safeHref(el.getAttribute("href") ?? "");
      return href ? `<a href="${escapeHtml(href)}">${inner}</a>` : inner;
    }
    if (tag === "p" && !inner.replace(/<br>/g, "").trim()) return "";
    // A browser keeps a <br> at the end of a block so it has a line to type on: drop it.
    if (tag === "p" || tag === "li") return `<${tag}>${inner.replace(/(<br>)+$/, "") || "<br>"}</${tag}>`;
    return `<${tag}>${inner}</${tag}>`;
  };
  const html = Array.from(root.childNodes).map(walk).join("");
  return (root.textContent ?? "").replace(/\u200b/g, "").trim() ? html : "";
}

/** Parses HTML into the editor's allowed shape (used for value / defaultValue). */
function parseInto(root: HTMLElement, html: string) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  root.innerHTML = "";
  const clean = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent ?? "");
    if (node.nodeType !== Node.ELEMENT_NODE || DROP.has((node as Element).tagName.toUpperCase())) return null;
    const el = node as HTMLElement;
    const tag = INLINE[el.tagName] ?? BLOCK[el.tagName];
    const kids = Array.from(el.childNodes).map(clean).filter(Boolean) as Node[];
    if (!tag) {
      const f = document.createDocumentFragment();
      kids.forEach((k) => f.append(k));
      return f;
    }
    const out = document.createElement(tag);
    if (tag === "a") {
      const href = safeHref(el.getAttribute("href") ?? "");
      if (!href) {
        const f = document.createDocumentFragment();
        kids.forEach((k) => f.append(k));
        return f;
      }
      out.setAttribute("href", href);
    }
    kids.forEach((k) => out.append(k));
    return out;
  };
  Array.from(doc.body.childNodes).forEach((n) => {
    const c = clean(n);
    if (c) root.append(c);
  });
  normalizeBlocks(root);
}

/* ---- DOM helpers ------------------------------------------------------------------------------ */

const isBlock = (n: Node) => n.nodeType === Node.ELEMENT_NODE && ["P", "UL", "OL", "LI", "DIV"].includes((n as Element).tagName);

/** Every root child is a p, ul or ol; loose text and inline nodes go into a p; divs become p. */
function normalizeBlocks(root: HTMLElement) {
  let loose: HTMLElement | null = null;
  for (const n of Array.from(root.childNodes)) {
    if (n.nodeType === Node.ELEMENT_NODE && (n as Element).tagName === "DIV") {
      const p = document.createElement("p");
      while (n.firstChild) p.append(n.firstChild);
      root.replaceChild(p, n);
      loose = null;
      continue;
    }
    if (isBlock(n)) {
      loose = null;
      continue;
    }
    if (n.nodeType === Node.TEXT_NODE && !n.textContent && !loose) {
      n.remove();
      continue;
    }
    if (!loose) {
      loose = document.createElement("p");
      root.insertBefore(loose, n);
    }
    loose.append(n);
  }
  if (!root.firstChild) {
    const p = document.createElement("p");
    p.append(document.createElement("br"));
    root.append(p);
  }
}

/** Text nodes inside root, in order. */
function textNodes(root: Node): Text[] {
  const out: Text[] = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) out.push(w.currentNode as Text);
  return out;
}

/** A position as a character offset in the editor's text, plus the block index: survives DOM rewrites that keep the text. */
type Offsets = { start: number; end: number };
function getOffsets(root: HTMLElement): Offsets | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const r = sel.getRangeAt(0);
  if (!root.contains(r.startContainer) || !root.contains(r.endContainer)) return null;
  const at = (container: Node, offset: number) => {
    const pre = document.createRange();
    pre.selectNodeContents(root);
    pre.setEnd(container, offset);
    return pre.toString().length;
  };
  return { start: at(r.startContainer, r.startOffset), end: at(r.endContainer, r.endOffset) };
}
function setOffsets(root: HTMLElement, o: Offsets | null) {
  if (!o) return;
  const nodes = textNodes(root);
  // The start prefers the next node at a boundary (inside "bold" rather than at the end of the
  // text before it); the end prefers the node it ends.
  const find = (n: number, preferNext = false): [Node, number] => {
    let acc = 0;
    for (const t of nodes) {
      const len = t.data.length;
      if (preferNext ? n < acc + len : n <= acc + len) return [t, n - acc];
      acc += len;
    }
    const last = nodes[nodes.length - 1];
    return last ? [last, last.data.length] : [root.firstChild ?? root, 0];
  };
  const r = document.createRange();
  const [sn, so] = find(o.start, o.start !== o.end);
  const [en, eo] = find(o.end);
  r.setStart(sn, so);
  r.setEnd(en, eo);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(r);
}

/** The nearest ancestor (or self) of node inside root with one of the tags. */
function closest(node: Node | null, root: HTMLElement, tags: string[]): HTMLElement | null {
  let n: Node | null = node;
  while (n && n !== root) {
    if (n.nodeType === Node.ELEMENT_NODE && tags.includes((n as Element).tagName)) return n as HTMLElement;
    n = n.parentNode;
  }
  return null;
}

/** Splits the text nodes at the range's ends and returns the text nodes wholly inside it. */
function selectedTexts(root: HTMLElement, r: Range): Text[] {
  if (r.startContainer.nodeType === Node.TEXT_NODE && r.startOffset > 0 && r.startOffset < (r.startContainer as Text).length) {
    const tail = (r.startContainer as Text).splitText(r.startOffset);
    if (r.endContainer === r.startContainer) r.setEnd(tail, r.endOffset - r.startOffset);
    r.setStart(tail, 0);
  }
  if (r.endContainer.nodeType === Node.TEXT_NODE && r.endOffset > 0 && r.endOffset < (r.endContainer as Text).length) {
    (r.endContainer as Text).splitText(r.endOffset);
  }
  return textNodes(root).filter((t) => t.data.length > 0 && r.intersectsNode(t) && !(t === r.endContainer && r.endOffset === 0) && !(t === r.startContainer && r.startOffset === t.length));
}

function unwrap(el: Element) {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) parent.insertBefore(el.firstChild, el);
  parent.removeChild(el);
}

/** Merges neighbouring inline elements of the same kind (and link target), drops empty ones. */
function tidy(root: HTMLElement) {
  root.querySelectorAll("strong, em, a").forEach((el) => {
    if (!el.textContent && !el.querySelector("br")) el.remove();
  });
  let changed = true;
  while (changed) {
    changed = false;
    root.querySelectorAll("strong, em, a").forEach((el) => {
      const next = el.nextSibling;
      if (next && next.nodeType === Node.ELEMENT_NODE && (next as Element).tagName === el.tagName && (el.tagName !== "A" || (next as Element).getAttribute("href") === el.getAttribute("href"))) {
        while (next.firstChild) el.append(next.firstChild);
        next.remove();
        changed = true;
      }
    });
  }
  // Adjacent lists of one kind become one.
  for (const list of Array.from(root.querySelectorAll(":scope > ul, :scope > ol"))) {
    const next = list.nextElementSibling;
    if (next && next.tagName === list.tagName) {
      while (next.firstChild) list.append(next.firstChild);
      next.remove();
    }
  }
  root.normalize();
}

type Mark = "strong" | "em";

/** Bold or italic on the selection: wraps what is not yet marked, or unwraps when all of it is. */
function toggleMark(root: HTMLElement, mark: Mark) {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return;
  const r = sel.getRangeAt(0);
  const o = getOffsets(root);
  const texts = selectedTexts(root, r);
  if (!texts.length) return;
  const tag = mark.toUpperCase();
  const all = texts.every((t) => closest(t, root, [tag]));
  if (all) {
    const owners = new Set(texts.map((t) => closest(t, root, [tag])!));
    const chosen = new Set(texts);
    for (const owner of owners) {
      const keep = textNodes(owner).filter((t) => !chosen.has(t));
      unwrap(owner);
      for (const t of keep) {
        const w = document.createElement(mark);
        t.parentNode?.insertBefore(w, t);
        w.append(t);
      }
    }
  } else {
    for (const t of texts) {
      if (closest(t, root, [tag])) continue;
      const w = document.createElement(mark);
      t.parentNode?.insertBefore(w, t);
      w.append(t);
    }
  }
  tidy(root);
  setOffsets(root, o);
}

/** The root-level blocks and list items the selection touches. */
function selectedBlocks(root: HTMLElement): HTMLElement[] {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return [];
  const r = sel.getRangeAt(0);
  const out: HTMLElement[] = [];
  for (const child of Array.from(root.children) as HTMLElement[]) {
    if (child.tagName === "UL" || child.tagName === "OL") {
      for (const li of Array.from(child.children) as HTMLElement[]) if (r.intersectsNode(li)) out.push(li);
    } else if (r.intersectsNode(child)) out.push(child);
  }
  return out;
}

/** Turns the selected paragraphs into one list, or the selected items of that list back into paragraphs. */
function toggleList(root: HTMLElement, kind: "ul" | "ol") {
  const o = getOffsets(root);
  const blocks = selectedBlocks(root);
  if (!blocks.length) return;
  const TAG = kind.toUpperCase();
  const allIn = blocks.every((b) => b.tagName === "LI" && b.parentElement?.tagName === TAG);
  if (allIn) {
    for (const li of blocks) {
      const list = li.parentElement!;
      // Split the list around the item so it can sit between the halves as a paragraph.
      const after = document.createElement(list.tagName.toLowerCase());
      while (li.nextSibling) after.append(li.nextSibling);
      const p = document.createElement("p");
      while (li.firstChild) p.append(li.firstChild);
      if (!p.firstChild) p.append(document.createElement("br"));
      li.remove();
      list.after(p);
      if (after.firstChild) p.after(after);
      if (!list.firstChild) list.remove();
    }
  } else {
    const list = document.createElement(kind);
    const first = blocks[0];
    const anchorList = first.tagName === "LI" ? first.parentElement! : null;
    if (anchorList) {
      // Split the list the first item is in, and put the new list between.
      const after = document.createElement(anchorList.tagName.toLowerCase());
      let n: ChildNode | null = first;
      while (n) {
        const next: ChildNode | null = n.nextSibling;
        after.append(n);
        n = next;
      }
      anchorList.after(list);
      if (after.firstChild) list.after(after);
      if (!anchorList.firstChild) anchorList.remove();
    } else root.insertBefore(list, first);
    for (const b of blocks) {
      const li = document.createElement("li");
      while (b.firstChild) li.append(b.firstChild);
      if (!li.firstChild) li.append(document.createElement("br"));
      const parentList = b.parentElement && b.parentElement !== root && b.parentElement !== list ? b.parentElement : null;
      b.remove();
      if (parentList && !parentList.firstChild) parentList.remove();
      list.append(li);
    }
    // Items left after the moved ones in a split list stay where they were.
    root.querySelectorAll(":scope > ul:empty, :scope > ol:empty").forEach((l) => l.remove());
  }
  tidy(root);
  setOffsets(root, o);
}

/* ---- Component -------------------------------------------------------------------------------- */

type Formats = { strong: boolean; em: boolean; ul: boolean; ol: boolean; a: boolean };
const noFormats: Formats = { strong: false, em: false, ul: false, ol: false, a: false };

export type RichTextEditorProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "children"> & {
  /** What to write, a noun phrase: "Officer's comment", "Note on the claim". */
  label: React.ReactNode;
  /** One short sentence under the box: what to write and what to leave out. The error takes its place. */
  hint?: React.ReactNode;
  /** What is wrong and how to fix it, under the box; the box draws border-error. */
  error?: React.ReactNode;
  /** The starting HTML (sanitised on the way in). */
  defaultValue?: string;
  /** Called with clean HTML after each change ("" when empty). */
  onValueChange?: (html: string) => void;
  /** The words in the empty box. Never instead of the label. */
  placeholder?: string;
  /** The box's height in lines at least (default 5); it grows with the text. */
  rows?: number;
  /** A soft limit with a count under the box, counted in characters of text (formatting is free). */
  characterLimit?: number;
  /** Sends the HTML with a form, in a hidden input of this name. */
  name?: string;
  /** Must be answered: no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  disabled?: boolean;
  /** The words, from the translation files. */
  text?: Partial<RichTextEditorText>;
};

/** The label, the formatting toolbar, the editing box, then the hint (or error) and the count. */
export const RichTextEditor = React.forwardRef<HTMLDivElement, RichTextEditorProps>(function RichTextEditor(
  { label, hint, error, defaultValue = "", onValueChange, placeholder, rows = 5, characterLimit, name, required = false, disabled = false, text: textProp, id, className, ...props },
  ref,
) {
  const t = { ...defaultRichTextEditorText, ...textProp };
  const fieldText = useFieldText();
  const auto = React.useId().replace(/:/g, "");
  const base = id ?? `rte-${auto}`;
  const ids = { label: `${base}-label`, hint: `${base}-hint`, error: `${base}-error`, count: `${base}-count`, link: `${base}-link` };
  const editorRef = React.useRef<HTMLDivElement | null>(null);
  const toolbarRef = React.useRef<HTMLDivElement | null>(null);
  const history = React.useRef<{ stack: { html: string; o: Offsets | null }[]; at: number; timer: number | undefined }>({ stack: [], at: -1, timer: undefined });
  const pending = React.useRef<Set<Mark>>(new Set());
  const savedRange = React.useRef<Offsets | null>(null);
  const [html, setHtml] = React.useState("");
  const [length, setLength] = React.useState(0);
  const [formats, setFormats] = React.useState<Formats>(noFormats);
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [linkValue, setLinkValue] = React.useState("");
  const [linkError, setLinkError] = React.useState<string | undefined>();
  const [focusIndex, setFocusIndex] = React.useState(0);
  const over = characterLimit !== undefined && length > characterLimit;
  const hasError = (error !== undefined && error !== null && error !== false && error !== "") || over;
  const showMessage = error !== undefined && error !== null && error !== false && error !== "";

  const sync = React.useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const out = serializeRichText(el);
    setHtml(out);
    setLength((el.textContent ?? "").replace(/\u200b/g, "").length);
    onValueChange?.(out);
  }, [onValueChange]);

  const snapshot = React.useCallback((now = false) => {
    const el = editorRef.current;
    if (!el) return;
    const h = history.current;
    const push = () => {
      const entry = { html: el.innerHTML, o: getOffsets(el) };
      if (h.stack[h.at]?.html === entry.html) return;
      h.stack = h.stack.slice(0, h.at + 1);
      h.stack.push(entry);
      if (h.stack.length > 100) h.stack.shift();
      h.at = h.stack.length - 1;
    };
    window.clearTimeout(h.timer);
    if (now) push();
    else h.timer = window.setTimeout(push, 400);
  }, []);

  const restore = (step: -1 | 1) => {
    const el = editorRef.current;
    const h = history.current;
    snapshot(true);
    const next = h.at + step;
    if (!el || next < 0 || next >= h.stack.length) return;
    h.at = next;
    el.innerHTML = h.stack[next].html;
    setOffsets(el, h.stack[next].o);
    sync();
    readFormats();
  };

  React.useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    parseInto(el, defaultValue);
    sync();
    snapshot(true);
    // defaultValue is the starting value only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Which formats are on at the caret: the toolbar's pressed states. */
  const readFormats = React.useCallback(() => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || !sel.rangeCount || !el.contains(sel.anchorNode)) return;
    const n = sel.anchorNode;
    setFormats({
      strong: Boolean(closest(n, el, ["STRONG", "B"])) || pending.current.has("strong"),
      em: Boolean(closest(n, el, ["EM", "I"])) || pending.current.has("em"),
      ul: closest(n, el, ["LI"])?.parentElement?.tagName === "UL",
      ol: closest(n, el, ["LI"])?.parentElement?.tagName === "OL",
      a: Boolean(closest(n, el, ["A"])),
    });
  }, []);

  React.useEffect(() => {
    const on = () => readFormats();
    document.addEventListener("selectionchange", on);
    return () => document.removeEventListener("selectionchange", on);
  }, [readFormats]);

  const run = (fn: (el: HTMLElement) => void) => {
    const el = editorRef.current;
    if (!el || disabled) return;
    el.focus();
    if (savedRange.current) {
      setOffsets(el, savedRange.current);
      savedRange.current = null;
    }
    snapshot(true);
    fn(el);
    snapshot(true);
    sync();
    readFormats();
  };

  const mark = (m: Mark) =>
    run((el) => {
      const sel = window.getSelection();
      if (sel && sel.isCollapsed) {
        // Nothing selected: the next typed text takes the mark (or loses it).
        const on = m === "strong" ? formats.strong : formats.em;
        if (pending.current.has(m) || on === false) pending.current.has(m) ? pending.current.delete(m) : pending.current.add(m);
        if (on && !pending.current.has(m)) {
          // Leave the mark: put the caret after the element when it is at its end.
          const owner = closest(sel.anchorNode, el, [m.toUpperCase()]);
          if (owner && sel.anchorNode && sel.anchorOffset === (sel.anchorNode.textContent ?? "").length) {
            const r = document.createRange();
            const spacer = document.createTextNode("​");
            owner.after(spacer);
            r.setStart(spacer, 1);
            r.collapse(true);
            sel.removeAllRanges();
            sel.addRange(r);
          }
        }
        return;
      }
      toggleMark(el, m);
    });

  const list = (kind: "ul" | "ol") => run((el) => toggleList(el, kind));

  const openLink = () => {
    const el = editorRef.current;
    if (!el || disabled) return;
    savedRange.current = getOffsets(el);
    const sel = window.getSelection();
    const a = sel ? closest(sel.anchorNode, el, ["A"]) : null;
    setLinkValue(a?.getAttribute("href")?.replace(/^mailto:/, "") ?? "");
    setLinkError(savedRange.current && savedRange.current.start === savedRange.current.end && !a ? t.selectFirst : undefined);
    setLinkOpen(true);
  };
  const applyLink = () => {
    const href = safeHref(linkValue);
    if (!href) return setLinkError(t.badLink);
    const o = savedRange.current;
    if (!o || o.start === o.end) {
      // Inside a link with nothing selected: change its address.
      run((el) => {
        const sel = window.getSelection();
        const a = sel ? closest(sel.anchorNode, el, ["A"]) : null;
        a?.setAttribute("href", href);
      });
    } else
      run((el) => {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;
        const texts = selectedTexts(el, sel.getRangeAt(0));
        const oo = getOffsets(el);
        for (const tn of texts) {
          const old = closest(tn, el, ["A"]);
          if (old) {
            old.setAttribute("href", href);
            continue;
          }
          const a = document.createElement("a");
          a.setAttribute("href", href);
          tn.parentNode?.insertBefore(a, tn);
          a.append(tn);
        }
        tidy(el);
        setOffsets(el, oo);
      });
    setLinkOpen(false);
  };
  const removeLink = () => {
    run((el) => {
      const sel = window.getSelection();
      const a = sel ? closest(sel.anchorNode, el, ["A"]) : null;
      const o = getOffsets(el);
      if (a) unwrap(a);
      else el.querySelectorAll("a").forEach((x) => sel?.rangeCount && sel.getRangeAt(0).intersectsNode(x) && unwrap(x));
      tidy(el);
      setOffsets(el, o);
    });
    setLinkOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const mod = event.metaKey || event.ctrlKey;
    // The editor's shortcuts belong to it, not to a page shortcut (a search on Cmd+K).
    if (mod && ["b", "i", "k", "z", "y"].includes(event.key.toLowerCase())) event.stopPropagation();
    const k = event.key.toLowerCase();
    if (mod && k === "b") return event.preventDefault(), mark("strong");
    if (mod && k === "i") return event.preventDefault(), mark("em");
    if (mod && k === "k") return event.preventDefault(), openLink();
    if (mod && k === "z") return event.preventDefault(), restore(event.shiftKey ? 1 : -1);
    if (mod && k === "y") return event.preventDefault(), restore(1);
    if (event.key === "Enter" && !event.shiftKey) {
      const el = editorRef.current!;
      const sel = window.getSelection();
      const li = sel ? closest(sel.anchorNode, el, ["LI"]) : null;
      // Enter on an empty item leaves the list.
      if (li && !(li.textContent ?? "").replace(/​/g, "").trim()) {
        event.preventDefault();
        run(() => {
          const list = li.parentElement!;
          const after = document.createElement(list.tagName.toLowerCase());
          while (li.nextSibling) after.append(li.nextSibling);
          const p = document.createElement("p");
          p.append(document.createElement("br"));
          li.remove();
          list.after(p);
          if (after.firstChild) p.after(after);
          if (!list.firstChild) list.remove();
          const r = document.createRange();
          r.setStart(p, 0);
          r.collapse(true);
          sel?.removeAllRanges();
          sel?.addRange(r);
        });
      }
    }
  };

  /* A native beforeinput listener: React's onBeforeInput is a polyfill without inputType. */
  const onBeforeInput = (event: InputEvent) => {
    const e = event;
    if (e.inputType === "historyUndo") return event.preventDefault(), restore(-1);
    if (e.inputType === "historyRedo") return event.preventDefault(), restore(1);
    // A pending bold or italic wraps the typed text.
    if (e.inputType === "insertText" && e.data && pending.current.size) {
      event.preventDefault();
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      const r = sel.getRangeAt(0);
      r.deleteContents();
      // A space at the end of a block collapses unless it is a no-break space (as the browser types it).
      const textNode = document.createTextNode(e.data.replace(/ /g, "\u00a0"));
      let wrap: Node = textNode;
      for (const m of pending.current) {
        const w = document.createElement(m);
        w.append(wrap);
        wrap = w;
      }
      r.insertNode(wrap);
      const after = document.createRange();
      after.setStart(textNode, textNode.length);
      after.collapse(true);
      sel.removeAllRanges();
      sel.addRange(after);
      pending.current.clear();
      sync();
      snapshot();
    }
  };

  const beforeInputRef = React.useRef(onBeforeInput);
  beforeInputRef.current = onBeforeInput;
  React.useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const on = (e: Event) => beforeInputRef.current(e as InputEvent);
    el.addEventListener("beforeinput", on);
    return () => el.removeEventListener("beforeinput", on);
  }, []);

  const onInput = () => {
    const el = editorRef.current;
    if (!el) return;
    // Keep the block shape: a browser can leave a div or loose text at the top level.
    if (Array.from(el.childNodes).some((n) => !isBlock(n) || (n as Element).tagName === "DIV")) {
      const o = getOffsets(el);
      normalizeBlocks(el);
      setOffsets(el, o);
    }
    sync();
    snapshot();
  };

  const onPaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !text) return;
    snapshot(true);
    const r = sel.getRangeAt(0);
    r.deleteContents();
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    const frag = document.createDocumentFragment();
    let last: Node | null = null;
    lines.forEach((line, i) => {
      if (i > 0) frag.append(document.createElement("br"));
      last = document.createTextNode(line);
      frag.append(last);
    });
    r.insertNode(frag);
    if (last) {
      const after = document.createRange();
      after.setStartAfter(last);
      after.collapse(true);
      sel.removeAllRanges();
      sel.addRange(after);
    }
    sync();
    snapshot(true);
  };

  /* The toolbar: one tab stop, Left and Right (Home, End) move between the buttons (WAI-ARIA APG toolbar). */
  const tools: { key: string; node: (tabIndex: number) => React.ReactNode }[] = [
    { key: "bold", node: (tab) => <ToolButton tabIndex={tab} label={t.bold} pressed={formats.strong} icon="text-bold" onClick={() => mark("strong")} disabled={disabled} /> },
    { key: "italic", node: (tab) => <ToolButton tabIndex={tab} label={t.italic} pressed={formats.em} icon="text-italic" onClick={() => mark("em")} disabled={disabled} /> },
    { key: "ul", node: (tab) => <ToolButton tabIndex={tab} label={t.bulletListLabel} words={t.bulletList} pressed={formats.ul} onClick={() => list("ul")} disabled={disabled} /> },
    { key: "ol", node: (tab) => <ToolButton tabIndex={tab} label={t.numberedListLabel} words={t.numberedList} pressed={formats.ol} onClick={() => list("ol")} disabled={disabled} /> },
    { key: "link", node: (tab) => <ToolButton tabIndex={tab} label={t.link} pressed={formats.a} icon="link" onClick={openLink} disabled={disabled} aria-expanded={linkOpen} aria-controls={linkOpen ? ids.link : undefined} /> },
  ];
  const onToolbarKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: focusIndex + 1, ArrowLeft: focusIndex - 1, Home: 0, End: tools.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const i = (keys[event.key] + tools.length) % tools.length;
    setFocusIndex(i);
    toolbarRef.current?.querySelectorAll<HTMLButtonElement>("button")[i]?.focus();
  };

  const empty = length === 0 || !(editorRef.current?.textContent ?? "").replace(/​/g, "").length;
  const minHeight = `calc(${rows} * var(--rssb-type-content-regular-line-height) + 2 * var(--rssb-space-12))`;

  return (
    <div ref={ref} {...props} id={id} data-rssb="rich-text-editor" className={cn("flex min-w-0 flex-col gap-4 font-sans", className)}>
      <FieldLabel id={ids.label} required={required} onClick={() => editorRef.current?.focus()}>
        {label}
      </FieldLabel>
      <div
        ref={toolbarRef}
        role="toolbar"
        aria-label={t.toolbar}
        aria-controls={`${base}-box`}
        data-part="toolbar"
        className="flex flex-wrap items-center gap-4"
        onKeyDown={onToolbarKey}
        onMouseDown={(e) => {
          // Keep the selection in the box while a button is pressed.
          if ((e.target as HTMLElement).closest("button")) e.preventDefault();
        }}
        onFocus={(e) => {
          const i = Array.from(toolbarRef.current?.querySelectorAll("button") ?? []).indexOf(e.target as unknown as HTMLButtonElement);
          if (i >= 0) setFocusIndex(i);
        }}
      >
        {tools.map((tool, i) => (
          <React.Fragment key={tool.key}>
            {i === 2 || i === 4 ? <span aria-hidden="true" className="mx-4 h-16 border-s border-default" /> : null}
            {tool.node(i === focusIndex ? 0 : -1)}
          </React.Fragment>
        ))}
      </div>
      {linkOpen ? (
        <div id={ids.link} data-part="link-row" className="flex flex-wrap items-end gap-8 rounded-md bg-subtle p-12">
          <Input
            label={t.linkAddress}
            hint={linkError ? undefined : t.linkHint}
            error={linkError}
            value={linkValue}
            onChange={(e) => {
              setLinkValue(e.target.value);
              setLinkError(undefined);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              } else if (e.key === "Escape") {
                e.preventDefault();
                setLinkOpen(false);
                editorRef.current?.focus();
              }
            }}
            inputMode="url"
            autoFocus
            hideNecessity
            className="min-w-0 flex-1 basis-full sm:basis-0"
          />
          <div className="flex gap-8 pb-0">
            <Button type="button" size="md" onClick={applyLink}>
              {t.applyLink}
            </Button>
            {formats.a ? (
              <Button type="button" size="md" variant="outline" onClick={removeLink}>
                {t.removeLink}
              </Button>
            ) : (
              <Button
                type="button"
                size="md"
                variant="outline"
                onClick={() => {
                  setLinkOpen(false);
                  editorRef.current?.focus();
                }}
              >
                {t.cancel}
              </Button>
            )}
          </div>
        </div>
      ) : null}
      <div
        className={cn(
          "relative rounded-md border shadow-control",
          "transition-[border-color] duration-fast ease-standard motion-reduce:transition-none",
          "has-[[contenteditable]:focus]:border-primary has-[[contenteditable]:focus-visible]:focus-ring",
          disabled ? cn(colours.box.bgDisabled, colours.box.borderDisabled, "shadow-none") : hasError ? cn(colours.invalid.bg, colours.invalid.border) : cn(colours.box.bg, colours.box.border, "hover:border-primary"),
        )}
      >
        {empty && placeholder ? (
          <span aria-hidden="true" data-part="placeholder" className={cn("pointer-events-none absolute start-12 top-12 text-content-regular", colours.placeholder.fg)}>
            {placeholder}
          </span>
        ) : null}
        <div
          ref={editorRef}
          id={`${base}-box`}
          role="textbox"
          aria-multiline="true"
          aria-labelledby={ids.label}
          aria-describedby={[showMessage ? ids.error : hint ? ids.hint : null, characterLimit !== undefined ? ids.count : null].filter(Boolean).join(" ") || undefined}
          aria-invalid={hasError || undefined}
          aria-required={required || undefined}
          aria-disabled={disabled || undefined}
          aria-placeholder={placeholder}
          contentEditable={!disabled}
          suppressContentEditableWarning
          spellCheck
          data-part="editor"
          className={cn(
            "relative overflow-auto break-words px-12 py-12 text-content-regular outline-none",
            disabled ? "cursor-not-allowed text-neutral-disabled" : "text-primary",
            "[&_p]:m-0 [&_ul]:m-0 [&_ol]:m-0 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ps-24 [&_ol]:ps-24",
            "[&_strong]:text-content-bold [&_a]:text-link [&_a]:underline",
          )}
          style={{ minHeight, maxHeight: "60vh" }}
          onKeyDown={onKeyDown}
          onInput={onInput}
          onPaste={onPaste}
          onDrop={(e) => e.preventDefault()}
          onBlur={() => snapshot(true)}
        />
      </div>
      <div className="flex min-w-0 items-start gap-16">
        <div className="min-w-0 flex-1">{showMessage ? <FieldError id={ids.error}>{error}</FieldError> : hint ? <FieldHint id={ids.hint}>{hint}</FieldHint> : null}</div>
        {characterLimit !== undefined ? (
          <span id={ids.count} data-part="count" className={cn("shrink-0 text-caption-regular", over ? colours.countOver.fg : colours.count.fg)}>
            <span aria-hidden="true">{fieldText.characterCount(length, characterLimit)}</span>
            <span className="sr-only">{over ? fieldText.charactersTooMany(length - characterLimit) : fieldText.charactersRemaining(characterLimit - length)}</span>
          </span>
        ) : null}
      </div>
      {name ? <input type="hidden" name={name} value={html} disabled={disabled} /> : null}
    </div>
  );
});

/* A toolbar button: ghost sm, icon only (with its name) or short words; pressed fills bg-muted and the icon turns bold. */
function ToolButton({ label, words, icon, pressed, onClick, disabled, tabIndex, ...aria }: { label: string; words?: string; icon?: "text-bold" | "text-italic" | "link"; pressed: boolean; onClick: () => void; disabled?: boolean; tabIndex: number } & React.AriaAttributes) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      iconOnly={Boolean(icon)}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      tabIndex={tabIndex}
      disabled={disabled}
      onClick={onClick}
      data-pressed={pressed ? "" : undefined}
      className={cn(pressed && cn(colours.pressed.bg, colours.pressed.fg))}
      {...aria}
    >
      {icon ? <Icon name={icon} variant={pressed ? "bold" : "linear"} /> : words}
    </Button>
  );
}
