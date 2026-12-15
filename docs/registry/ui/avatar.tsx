"use client";

/**
 * RSSB Avatar: a person or an organisation shown as a small round (person) or rounded-square
 * (organisation) mark, beside or in place of their name.
 *
 *   <Avatar name="Uwase Mutoni" />                              initials "UM" in a 40 circle
 *   <Avatar name="Umucyo Builders Ltd" kind="organisation" />   "UB" in a rounded square
 *   <Avatar size="xs" name="Uwase Mutoni" decorative />         beside the printed name
 *
 * Content, in this order: the image (src) once it has loaded; else the first letter of the name, upper-
 * cased for the language (lang), in the monogram face; else an icon (user for a person, building for an
 * organisation). No letter at 2xs (16), which shows the icon. The letter sits in white
 * (text-on-avatar) on its person's gradient: one of eight (bg-gradient-avatar-*), picked by a stable
 * hash of the name, so the same name has the same colour on every screen. The icon sits on the one
 * lavender fill (bg-avatar) in text-avatar.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+, the
 * RSSB Icon (icon.tsx + icon-data.ts) and the cn helper. Every class is an RSSB preset class, so
 * every colour, size and space comes from a token.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconSize } from "./icon";

/** 2xs 16, xs 24, sm 32, md 40 (default), lg 48, xl 64. */
export type AvatarSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";

/** person: round. organisation (an employer, health facility, bank): a rounded square. */
export type AvatarKind = "person" | "organisation";

/**
 * Colour classes per kind, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. The avatar is not interactive: one state. The lavender fill
 * (bg-avatar, the RSSB Figma avatar) shows behind the bold (solid) icon (text-avatar): no name, or
 * the 2xs size. A letter sits on its person's gradient instead (tints below).
 */
const colours: Record<AvatarKind, { bg: string; fg: string }> = {
  person: {
    bg: "bg-avatar",
    fg: "text-avatar",
  },
  organisation: {
    bg: "bg-avatar",
    fg: "text-avatar",
  },
};

/* A person's colour: the eight avatar gradients, in the order of tokens/tokens.json (the hash counts
   them in this order, so never reorder them). The letter on each is text-on-avatar (white), decorative:
   npm run check:contrast holds it to 2:1 on every stop from each token's "decorative" list. */
const tints = [
  "bg-gradient-avatar-blue",
  "bg-gradient-avatar-coral",
  "bg-gradient-avatar-pink",
  "bg-gradient-avatar-teal",
  "bg-gradient-avatar-violet",
  "bg-gradient-avatar-amber",
  "bg-gradient-avatar-rose",
  "bg-gradient-avatar-green",
] as const;

/** The same name always gives the same gradient: FNV-1a over the name, trimmed, spaces collapsed, lower-cased. */
function tintOf(name: string) {
  const key = name.trim().replace(/\s+/g, " ").normalize("NFC").toLowerCase();
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return tints[h % tints.length];
}

/* Per size: the box (avatar-16 ... avatar-64) and the letter size, half the box (24 -> 12, as the RSSB
   Figma avatar). One letter in the monogram family (Cloister Black, else UnifrakturMaguntia), weight
   400. No letter at 16. npm run specs reads this map. */
const sizes: Record<AvatarSize, string> = {
  "2xs": "size-avatar-16",
  xs: "size-avatar-24 text-[length:calc(var(--rssb-avatar-24)/2)]",
  sm: "size-avatar-32 text-[length:calc(var(--rssb-avatar-32)/2)]",
  md: "size-avatar-40 text-[length:calc(var(--rssb-avatar-40)/2)]",
  lg: "size-avatar-48 text-[length:calc(var(--rssb-avatar-48)/2)]",
  xl: "size-avatar-64 text-[length:calc(var(--rssb-avatar-64)/2)]",
};

/* Per size: how many initials fit, the fallback icon (icon-16 at 16 to 32, icon-20 at 40, icon-24 at
   48 and 64), and the organisation radius (radius-sm at 16 and 24, radius-md from 32). One letter at
   every size (the first letter of the name), as the RSSB Figma avatar. */
const content: Record<AvatarSize, { letters: 0 | 1 | 2; icon: IconSize; square: string }> = {
  "2xs": { letters: 0, icon: 16, square: "rounded-sm" },
  xs: { letters: 1, icon: 16, square: "rounded-sm" },
  sm: { letters: 1, icon: 16, square: "rounded-md" },
  md: { letters: 1, icon: 20, square: "rounded-md" },
  lg: { letters: 1, icon: 24, square: "rounded-md" },
  xl: { letters: 1, icon: 24, square: "rounded-md" },
};

/* A fixed square that never shrinks in a flex row; the content is centred and clipped to the shape.
   select-none: the initials are a picture, not text to copy. */
const base = "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden font-sans align-middle";

/** The first letter of each of the first `count` words, upper-cased for the language. */
function initialsOf(name: string | undefined, count: number, lang: string | undefined) {
  if (!name || count === 0) return "";
  const words = name.trim().split(/\s+/).filter(Boolean);
  let out = "";
  for (const word of words) {
    // The first letter (or digit) of the word: skips a leading bracket or quote, keeps é, ŝ ...
    const first = Array.from(word).find((ch) => /[\p{L}\p{N}]/u.test(ch));
    if (!first) continue;
    out += first;
    if (Array.from(out).length === count) break;
  }
  try {
    return out.toLocaleUpperCase(lang || "en");
  } catch {
    return out.toUpperCase();
  }
}

export type AvatarProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** 2xs 16, xs 24, sm 32, md 40 (default), lg 48, xl 64. One size per list: xs beside one line of text, sm or md beside two, lg on a card, xl in a profile header. */
  size?: AvatarSize;
  /** "person" (default, round) or "organisation" (rounded square) for an employer, health facility or bank. */
  kind?: AvatarKind;
  /** The full name as stored ("Uwase Mutoni", "Umucyo Builders Ltd"). Gives the initials and the accessible name. Without it the avatar shows the icon. */
  name?: string;
  /** Image URL. Shown once it loads; while it loads, and if it fails, the initials or the icon show. */
  src?: string;
  /** true when the name is printed beside the avatar (lists, the UserChip): hidden from screen readers, so the name is not read twice. */
  decorative?: boolean;
};

/** A person or an organisation as a small mark: image, else initials, else an icon. Not interactive. */
export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { size = "md", kind = "person", name, src, decorative = false, lang, className, ...props },
  ref,
) {
  const box = sizes[size] ?? sizes.md;
  const s = content[size] ?? content.md;
  const c = colours[kind] ?? colours.person;
  const [failed, setFailed] = React.useState(false);
  const imgRef = React.useRef<HTMLImageElement | null>(null);

  // A new src gets a new chance to load.
  React.useEffect(() => setFailed(false), [src]);
  // An image that failed before hydration fired its error event before React listened.
  React.useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);

  const initials = initialsOf(name, s.letters, lang);
  const label = name?.trim();
  // A letter takes its person's gradient and the white letter; the icon keeps the lavender fill.
  const tint = initials && label ? tintOf(label) : null;
  const hidden = decorative || !label;
  const a11y = hidden ? { "aria-hidden": true as const } : { role: "img", "aria-label": label };

  return (
    <span
      ref={ref}
      data-rssb="avatar"
      data-size={size}
      data-kind={kind}
      data-tint={tint ? tint.replace("bg-gradient-avatar-", "") : undefined}
      lang={lang}
      {...a11y}
      {...props}
      className={cn(base, box, kind === "organisation" ? s.square : "rounded-full", tint ?? c.bg, tint ? "text-on-avatar" : c.fg, className)}
    >
      {initials ? (
        <span aria-hidden="true" data-part="initials" className="font-monogram [font-weight:400]">
          {initials}
        </span>
      ) : (
        <span aria-hidden="true" data-part="icon" className="flex">
          <Icon name={kind === "organisation" ? "building" : "user"} size={s.icon} variant="bold" />
        </span>
      )}
      {src && !failed ? (
        // The fill and the initials stay underneath while the image loads; it covers them once painted.
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={imgRef} src={src} alt="" data-part="image" onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover" />
      ) : null}
    </span>
  );
});
