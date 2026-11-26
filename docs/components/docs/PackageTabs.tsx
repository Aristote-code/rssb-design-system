"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CodeBlock } from "./CodeBlock";
import { CopyButton } from "./CopyButton";

const MANAGERS = ["npm", "pnpm", "yarn"] as const;
type Manager = (typeof MANAGERS)[number];

/**
 * Package-manager install block with a sliding 1px accent underline (300 ms, ease-tab).
 * Awaiting component: chrome tabs until RSSB has Tabs; swap them then.
 */
export function PackageTabs({ commands }: { commands: Record<Manager, string> }) {
  const [active, setActive] = useState<Manager>("npm");
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    function measure() {
      const el = refs.current[MANAGERS.indexOf(active)];
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % MANAGERS.length;
    if (e.key === "ArrowLeft") next = (i - 1 + MANAGERS.length) % MANAGERS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = MANAGERS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(MANAGERS[next]);
    refs.current[next]?.focus();
  }

  return (
    <div className="mt-16 rounded-3xl bg-bg-subtle md:mt-24">
      <div role="tablist" aria-label="Package manager" className="relative flex h-48 items-stretch gap-20 border-b border-border px-20 md:h-52">
        {MANAGERS.map((m, i) => (
          <button
            key={m}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${m}`}
            aria-selected={active === m}
            aria-controls={`${base}-panel`}
            tabIndex={active === m ? 0 : -1}
            onClick={() => setActive(m)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "rounded-2xs text-xs font-medium transition-colors duration-fast ease-standard md:text-sm",
              active === m ? "text-text-strong" : "text-text-muted hover:text-text-strong",
            )}
          >
            {m}
          </button>
        ))}
        {bar && (
          <span
            aria-hidden="true"
            className="absolute -bottom-1 h-1 bg-accent transition-all duration-slide ease-tab"
            style={{ left: bar.left, width: bar.width }}
          />
        )}
      </div>
      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${active}`} className="p-12">
        <div className="flex items-center justify-between py-2 pl-8">
          <span className="font-mono text-xs text-text-muted md:text-sm">terminal</span>
          <CopyButton variant="icon" text={commands[active]} label={`Copy ${active} command`} />
        </div>
        <CodeBlock code={commands[active]} lang="bash" lineNumbers={false} label={`${active} command`} />
      </div>
    </div>
  );
}
