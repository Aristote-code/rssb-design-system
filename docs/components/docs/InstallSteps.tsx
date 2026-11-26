import { foundationFiles, installFiles } from "@/lib/registry-deps";
import type { Lang } from "./CodeBlock";
import { PackageTabs } from "./PackageTabs";
import { SourceBlock } from "./SourceBlock";
import { Code } from "./Typography";

/** Generated files: the twin names them instead of printing them (lib/md/render.ts, SourceBlock). */
const GENERATED = new Set(["app/tokens.css", "registry/tailwind/rssb-preset.cjs", "registry/ui/icon-data.ts"]);
/** The icon drawings are licensed for use inside RSSB products only (ICONS-LICENSE.md), so the page never prints them. */
const ICON_DATA_NOTE = `// icon-data.ts holds the RSSB icon drawings. Copy docs/registry/ui/icon-data.ts
// from the RSSB design system repository unchanged; it is licensed for use
// inside RSSB products only (see ICONS-LICENSE.md).`;
const langOf = (f: string): Lang => (f.endsWith(".css") ? "css" : "tsx");

const tailwindConfig = `// tailwind.config.ts
import rssb from "./rssb-preset.cjs";

export default { presets: [rssb], content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"] };`;

/**
 * Installation steps for a registry component, derived from its code (lib/registry-deps.ts): the
 * npm packages it imports, the tokens and preset every product loads once, then every file it
 * needs, the component's own first, each as its own copyable block (AlignUI source blocks).
 */
export function InstallSteps({ id }: { id: string }) {
  const { files, npm } = installFiles(id);
  const foundation = foundationFiles();
  return (
    <ol className="steps">
      {npm.length > 0 && (
        <li>
          <h3 className="step-title">Install the {npm.length === 1 ? "dependency" : "dependencies"}:</h3>
          <PackageTabs commands={{ npm: `npm install ${npm.join(" ")}`, pnpm: `pnpm add ${npm.join(" ")}`, yarn: `yarn add ${npm.join(" ")}` }} />
        </li>
      )}
      <li>
        <h3 className="step-title">
          Load the RSSB tokens and Tailwind preset, once per product: import <Code>tokens.css</Code> at the top of the global
          CSS and use <Code>rssb-preset.cjs</Code> as the only preset (for a TypeScript config, copy <Code>rssb-preset.d.cts</Code>{" "}
          beside it).
        </h3>
        {foundation.map((f) => (
          <SourceBlock key={f.source} path={f.target} code={f.code} lang={langOf(f.source)} from={`docs/${f.source}`} />
        ))}
        <SourceBlock path="/tailwind.config.ts" code={tailwindConfig} />
      </li>
      <li>
        <h3 className="step-title">
          Create {files.length === 1 ? "this file" : `these ${files.length} files`} and paste the code into{" "}
          {files.length === 1 ? "it" : "each"}:{" "}
          {files.map((f, i) => (
            <span key={f.source}>
              {i > 0 && (i === files.length - 1 ? " and " : ", ")}
              <Code>{f.target.split("/").pop()}</Code>
            </span>
          ))}
          .
        </h3>
        {files.map((f) => (
          <SourceBlock
            key={f.source}
            path={f.target}
            code={f.source === "registry/ui/icon-data.ts" ? ICON_DATA_NOTE : f.code}
            lang={langOf(f.source)}
            {...(GENERATED.has(f.source) ? { from: `docs/${f.source}` } : {})}
          />
        ))}
      </li>
      <li>
        <h3 className="step-title">Check the import paths match your project setup.</h3>
      </li>
    </ol>
  );
}
