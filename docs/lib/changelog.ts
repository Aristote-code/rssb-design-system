/**
 * CHANGELOG.md (the repository root) read into releases, for the Changelog page: the file and the
 * page are one source. Reads the Keep a Changelog shape the file uses: an intro paragraph,
 * `## [version] - date` per release, `### Added` (Changed, Deprecated, Removed, Fixed, Security)
 * per kind of change, and one `- ` line per change (continuation lines indented). Inline: `code`,
 * [links](url) and **bold**. Server only.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export type ChangeSection = { title: string; items: string[]; paragraphs: string[] };
export type Release = { version: string; date?: string; paragraphs: string[]; sections: ChangeSection[] };
export type Changelog = { intro: string[]; releases: Release[] };

export const CHANGELOG_FILE = path.join(process.cwd(), "..", "CHANGELOG.md");

export function readChangelog(file = CHANGELOG_FILE): Changelog {
  const out: Changelog = { intro: [], releases: [] };
  let release: Release | undefined;
  let section: ChangeSection | undefined;
  let para: string[] = [];
  let item: string[] | null = null;

  const flush = () => {
    if (item) {
      section?.items.push(item.join(" "));
      item = null;
    }
    if (para.length) {
      const text = para.join(" ");
      if (section) section.paragraphs.push(text);
      else if (release) release.paragraphs.push(text);
      else out.intro.push(text);
      para = [];
    }
  };

  for (const raw of readFileSync(file, "utf8").split("\n")) {
    const line = raw.trimEnd();
    let m: RegExpExecArray | null;
    if (/^# /.test(line)) continue;
    if (/^\[[^\]]+\]:\s/.test(line)) continue; // link reference definitions
    if ((m = /^## \[([^\]]+)\](?:\s+-\s+(\S+))?/.exec(line))) {
      flush();
      section = undefined;
      release = { version: m[1], ...(m[2] ? { date: m[2] } : {}), paragraphs: [], sections: [] };
      out.releases.push(release);
    } else if ((m = /^### (.+)/.exec(line)) && release) {
      flush();
      section = { title: m[1].trim(), items: [], paragraphs: [] };
      release.sections.push(section);
    } else if ((m = /^- (.+)/.exec(line)) && section) {
      flush();
      item = [m[1].trim()];
    } else if (!line.trim()) {
      flush();
    } else if (item && /^\s+\S/.test(line)) {
      item.push(line.trim());
    } else {
      if (item) flush();
      para.push(line.trim());
    }
  }
  flush();
  return out;
}

/** The heading id of a release: "unreleased", "v0-1-0". */
export const releaseId = (version: string) => (/^\d/.test(version) ? `v${version.replace(/\./g, "-")}` : version.toLowerCase().replace(/\W+/g, "-"));

/** Inline markdown split into parts the page renders: text, code, link and bold. */
export type Inline = { kind: "text" | "code" | "strong"; text: string } | { kind: "link"; text: string; href: string };
export function parseInline(s: string): Inline[] {
  const parts: Inline[] = [];
  const re = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    if (m.index > last) parts.push({ kind: "text", text: s.slice(last, m.index) });
    if (m[1] !== undefined) parts.push({ kind: "code", text: m[1] });
    else if (m[2] !== undefined) parts.push({ kind: "link", text: m[2], href: m[3] });
    else parts.push({ kind: "strong", text: m[4] });
    last = m.index + m[0].length;
  }
  if (last < s.length) parts.push({ kind: "text", text: s.slice(last) });
  return parts;
}
