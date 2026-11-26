"use client";

import { useEffect, useRef, useState } from "react";
import { useCopy } from "./CopyButton";

export type TokenKind = "colour" | "space" | "radius" | "shadow" | "text";
export type Token = { name: string; cssVar: string };

function toHex(computed: string) {
  const n = computed.match(/[\d.]+/g)?.map(Number) ?? [];
  if (n.length < 3) return computed;
  const [r, g, b, a = 1] = n;
  const h = (v: number) => Math.round(v).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}${a < 1 ? h(a * 255) : ""}`.toUpperCase();
}

/** Re-render when the theme changes (toggle or system preference). */
function useThemeVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const bump = () => setV((x) => x + 1);
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", bump);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", bump);
    };
  }, []);
  return v;
}

function readValue(kind: TokenKind, cssVar: string, band: HTMLElement | null) {
  const root = getComputedStyle(document.documentElement);
  if (kind === "colour") return band ? toHex(getComputedStyle(band).backgroundColor) : "";
  if (kind === "text") {
    const size = root.getPropertyValue(`--text-${cssVar}`).trim();
    const lead = root.getPropertyValue(`--leading-${cssVar}`).trim();
    return `${parseFloat(size)}/${parseFloat(lead)}`;
  }
  return root.getPropertyValue(cssVar).trim();
}

function Preview({ kind, cssVar }: { kind: TokenKind; cssVar: string }) {
  switch (kind) {
    case "space":
      return <span className="h-16 bg-accent" style={{ width: `var(${cssVar})` }} />;
    case "radius":
      return (
        <span
          className="h-48 w-48 bg-accent-subtle ring-1 ring-inset ring-accent-border"
          style={{ borderRadius: `var(${cssVar})` }}
        />
      );
    case "shadow":
      return <span className="h-40 w-64 rounded-docs-sm bg-surface" style={{ boxShadow: `var(${cssVar})` }} />;
    case "text":
      return (
        <span
          className="font-semibold text-text-strong"
          style={{ fontSize: `var(--text-${cssVar})`, lineHeight: `var(--leading-${cssVar})` }}
        >
          Aa
        </span>
      );
    default:
      return null;
  }
}

function TokenCard({ token, kind, version }: { token: Token; kind: TokenKind; version: number }) {
  const band = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const { state, copy } = useCopy();

  useEffect(() => {
    setValue(readValue(kind, token.cssVar, band.current));
  }, [kind, token.cssVar, version]);

  const varLabel = kind === "text" ? `var(--text-${token.cssVar})` : `var(${token.cssVar})`;

  return (
    <li className="overflow-hidden rounded-docs-lg border border-border bg-surface">
      <div
        ref={band}
        className="flex h-swatch-band items-center justify-center border-b border-border bg-bg-subtle"
        style={kind === "colour" ? { background: `var(${token.cssVar})` } : undefined}
      >
        <Preview kind={kind} cssVar={token.cssVar} />
      </div>
      <div className="px-14 pb-14 pt-10">
        <p className="truncate text-sm font-medium text-text-strong">{token.name}</p>
        <p className="mt-4 truncate text-xs text-text-muted">{varLabel}</p>
        <button
          type="button"
          onClick={() => copy(value)}
          aria-label={`Copy ${token.name} value ${value}`}
          title="Copy value"
          className="mt-10 inline-flex h-22 max-w-full items-center truncate rounded-xs bg-bg-subtle px-7 font-mono text-xs font-medium text-text ring-1 ring-inset ring-border transition-colors duration-fast ease-standard hover:bg-bg-muted hover:text-text-strong"
        >
          {state === "copied" ? "Copied" : state === "failed" ? "Failed" : value || "…"}
        </button>
        <span className="sr-only" role="status">
          {state === "copied" ? `Copied ${value}` : ""}
        </span>
      </div>
    </li>
  );
}

/** Swatch / token grid: auto-fill min 174, gap 16 x 22 (reference: foundation colour grid). */
export function TokenGrid({ tokens, kind, label }: { tokens: Token[]; kind: TokenKind; label: string }) {
  const version = useThemeVersion();
  return (
    <ul aria-label={label} className="mt-32 grid grid-cols-swatches gap-x-16 gap-y-22">
      {tokens.map((t) => (
        <TokenCard key={t.cssVar} token={t} kind={kind} version={version} />
      ))}
    </ul>
  );
}
