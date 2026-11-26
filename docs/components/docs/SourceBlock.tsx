import { CodeBlock, type Lang } from "./CodeBlock";
import { CopyButton } from "./CopyButton";

/**
 * File source block: path caption + copy icon + code surface (reference: .component-source).
 * `from` names a GENERATED file in this repository (tokens.css, the preset, icon-data.ts): the page
 * still shows and copies it, and the markdown twin points at the file instead of repeating it.
 */
export function SourceBlock({ path, code, lang = "tsx", from }: { path: string; code: string; lang?: Lang; from?: string }) {
  return (
    <div data-source-path={path} className="mt-16 flex flex-col gap-12 rounded-3xl bg-bg-subtle p-12 md:mt-24">
      <div className="flex items-center justify-between pl-8">
        <span className="truncate font-mono text-xs text-text-muted md:text-sm">{path}</span>
        <CopyButton variant="icon" text={code} label={`Copy ${path}`} />
      </div>
      <CodeBlock code={code} lang={lang} label={path} />
    </div>
  );
}
