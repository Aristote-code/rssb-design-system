// The system's version and the one-line header rssb init and rssb add write at the top of every file
// they copy. The version is the root package.json's (the one source); the header names it and the
// file's path in the repository, so rssb status can tell which copies are older than the repository.
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./paths.mjs";

export const VERSION = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")).version;

const HEADER = /^(?:\/\/|\/\*) RSSB design system v(\d+\.\d+\.\d+) · (\S+) · copied by rssb (init|add)(?: \*\/)?\r?\n/;

/** The header line for a copy of `from` (an absolute path in the repository), in the comment syntax of `to`. */
export function header(to, from, by, version = VERSION) {
  const line = `RSSB design system v${version} · ${path.relative(ROOT, from).split(path.sep).join("/")} · copied by rssb ${by}`;
  return /\.css$/.test(to) ? `/* ${line} */\n` : `// ${line}\n`;
}

/** The header of a copied file's text: { version, source, by }, or null when it has none. */
export function readHeader(text) {
  const m = HEADER.exec(text);
  return m ? { version: m[1], source: m[2], by: m[3] } : null;
}

/** The text without its header line (unchanged when it has none). */
export const stripHeader = (text) => text.replace(HEADER, "");

/** -1, 0 or 1, comparing two x.y.z versions. */
export function compareVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  return 0;
}
