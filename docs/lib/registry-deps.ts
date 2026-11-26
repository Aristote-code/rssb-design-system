/**
 * What a product needs to install one registry component, read from the code itself: the
 * component's imports are followed transitively through registry/ui and lib, so the list is always
 * complete (Input brings field.tsx, icon.tsx, icon-data.ts and cn.ts). Server only.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type InstallFile = {
  /** Path in this repository, from docs/ (registry/ui/field.tsx). */
  source: string;
  /** Where it goes in a product (/components/ui/field.tsx). */
  target: string;
  code: string;
};

/** Packages every React product already has; never listed as something to install. */
const PROVIDED = new Set(["react", "react-dom", "next"]);
const IMPORT = /(?:^|\n)\s*(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,]+?\s+from\s+)?["']([^"']+)["']/g;

const docs = () => process.cwd();
const packageName = (spec: string) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);

function resolveLocal(spec: string, fromFile: string): string | null {
  const base = spec.startsWith("@/") ? path.join(docs(), spec.slice(2)) : path.resolve(path.dirname(path.join(docs(), fromFile)), spec);
  for (const ext of ["", ".tsx", ".ts", "/index.tsx", "/index.ts"]) {
    const f = base + ext;
    if (existsSync(f) && /\.(tsx?|cjs|mjs|js)$/.test(f)) return path.relative(docs(), f);
  }
  return null;
}

/** registry/ui/x.tsx -> /components/ui/x.tsx; lib/x.ts -> /lib/x.ts (AGENTS.md "How to build with it"). */
function targetOf(source: string) {
  if (source.startsWith("registry/ui/")) return `/components/ui/${source.slice("registry/ui/".length)}`;
  return `/${source}`;
}

export function installFiles(id: string): { files: InstallFile[]; npm: string[] } {
  const files: InstallFile[] = [];
  const npm = new Set<string>();
  const seen = new Set<string>();
  const visit = (source: string) => {
    if (seen.has(source)) return;
    seen.add(source);
    const code = readFileSync(path.join(docs(), source), "utf8");
    files.push({ source, target: targetOf(source), code });
    for (const m of code.matchAll(IMPORT)) {
      const spec = m[1];
      if (spec.startsWith(".") || spec.startsWith("@/")) {
        const f = resolveLocal(spec, source);
        if (!f) throw new Error(`lib/registry-deps: ${source} imports ${spec}, which does not exist`);
        visit(f);
      } else if (!PROVIDED.has(packageName(spec))) npm.add(packageName(spec));
    }
  };
  visit(`registry/ui/${id}.tsx`);
  // The component first, then the other registry files it needs, then the lib helpers.
  const rank = (f: InstallFile) => (f.source === `registry/ui/${id}.tsx` ? 0 : f.source.startsWith("registry/") ? 1 : 2);
  const ordered = files.map((f, i) => ({ f, i })).sort((a, b) => rank(a.f) - rank(b.f) || a.i - b.i).map((x) => x.f);
  return { files: ordered, npm: [...npm].sort() };
}

/** Files every product loads once, whatever it installs: the tokens and the Tailwind preset (both generated). */
export function foundationFiles(): InstallFile[] {
  return [
    { source: "app/tokens.css", target: "/app/tokens.css" },
    { source: "registry/tailwind/rssb-preset.cjs", target: "/rssb-preset.cjs" },
  ].map((f) => ({ ...f, code: readFileSync(path.join(docs(), f.source), "utf8") }));
}
