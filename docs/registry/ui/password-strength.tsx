"use client";

/**
 * RSSB PasswordStrength: the strength meter and the rules checklist under a new-password Input
 * (create an account, set a new password, change a password).
 *
 * Anatomy (AlignUI's password input with levels, measured in docs/_review/d1-inputs/measurements.md):
 * a meter of three bars (progress-sm-height, 4 tall, space-8 apart, radius-full) with the strength
 * word at its end (Weak, Fair, Strong), then a short line ("Your password must have:") and one row per
 * rule: a 16 icon and the rule in caption-regular. A rule that is met turns its close-circle into a
 * bold tick-circle in text-success. The bars are bg-progress on a bg-muted track, as ProgressBar; the
 * word carries the level in its status colour, so the level is never colour alone.
 *
 * It sits under an Input type="password" with autoComplete="new-password" (space-8 between them)
 * and is that Input's description: give it an id and put that id in the Input's aria-describedby.
 * Screen readers hear each rule with "done" or "not done yet", and the new level once typing pauses.
 *
 * Needs: icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind
 * preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/** How strong the password is: weak (some rules met), fair (half or more), strong (every rule). */
export type PasswordLevel = "weak" | "fair" | "strong";

/**
 * Colour classes of the parts, read by npm run check:contrast: the strength word in its status
 * colour, the line and the rules on the surface the field sits on. The bars are bg-progress on a
 * bg-muted track (checked from the bg-progress note, as ProgressBar); the rule icons are
 * text-icon-default and, once met, text-success (their notes are checked at 3:1).
 */
const colours = {
  weak: {
    bg: "bg-surface",
    fg: "text-error",
  },
  fair: {
    bg: "bg-surface",
    fg: "text-warning",
  },
  strong: {
    bg: "bg-surface",
    fg: "text-success",
  },
  /* "Your password must have:" */
  title: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  /* A rule's text, met or not. */
  rule: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

/** One rule of the checklist: what it says and how to check it. */
export type PasswordRule = {
  /** A stable key: "length". */
  id: string;
  /** The rule as a short noun phrase, from the translation files: "At least 8 characters". */
  label: string;
  /** True when the password meets it. */
  test: (password: string) => boolean;
};

/** RSSB's password rules: 8 characters, a capital letter, a number and a symbol. */
export const defaultPasswordRules: PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "capital", label: "A capital letter", test: (v) => /\p{Lu}/u.test(v) },
  { id: "number", label: "A number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "A symbol, such as ! or #", test: (v) => /[^\p{L}\p{N}\s]/u.test(v) },
];

/** Every word the checklist shows or reads out. English by default; pass the translations. */
export type PasswordStrengthText = {
  /** The line over the rules. */
  title: string;
  /** The strength words at the end of the meter. */
  levels: Record<PasswordLevel, string>;
  /** Announced (polite) once typing pauses: "Password strength: Fair". */
  announce: (level: string) => string;
  /** Read after a rule that is met. */
  met: string;
  /** Read after a rule that is not met yet. */
  notMet: string;
};

export const defaultPasswordStrengthText: PasswordStrengthText = {
  title: "Your password must have:",
  levels: { weak: "Weak", fair: "Fair", strong: "Strong" },
  announce: (level) => `Password strength: ${level}`,
  met: "done",
  notMet: "not done yet",
};

const BARS = 3;
const ORDER: PasswordLevel[] = ["weak", "fair", "strong"];

/** The level for a password and its rules: every rule met is strong, half or more fair, else weak; null when empty. */
export function passwordLevel(password: string, rules: PasswordRule[] = defaultPasswordRules): PasswordLevel | null {
  if (!password) return null;
  const met = rules.filter((r) => r.test(password)).length;
  if (met === rules.length) return "strong";
  return met * 2 >= rules.length ? "fair" : "weak";
}

export type PasswordStrengthProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The password typed in the Input above. */
  value: string;
  /** The rules, in the order shown. RSSB's four by default (defaultPasswordRules). */
  rules?: PasswordRule[];
  /** The level from the product's own check (a server-side strength score), instead of the rules count. */
  level?: PasswordLevel | null;
  /** Hides the meter and keeps the checklist: a screen with a single rule, or a PIN. */
  hideMeter?: boolean;
  /** The words, from the translation files; English by default. */
  text?: Partial<PasswordStrengthText>;
};

/**
 * The meter and the checklist under a new-password Input. Give it an id and put it in the Input's
 * aria-describedby. className is layout only.
 */
export const PasswordStrength = React.forwardRef<HTMLDivElement, PasswordStrengthProps>(function PasswordStrength(
  { value, rules = defaultPasswordRules, level: levelProp, hideMeter = false, text: textProp, className, ...props },
  ref,
) {
  const t = React.useMemo(() => ({ ...defaultPasswordStrengthText, ...textProp, levels: { ...defaultPasswordStrengthText.levels, ...textProp?.levels } }), [textProp]);
  const level = levelProp !== undefined ? levelProp : passwordLevel(value, rules);
  const filled = level ? ORDER.indexOf(level) + 1 : 0;
  const titleId = React.useId();

  // The new level is announced once typing pauses, never on every key.
  const [announcement, setAnnouncement] = React.useState("");
  React.useEffect(() => {
    if (!level || hideMeter) return setAnnouncement("");
    const timer = setTimeout(() => setAnnouncement(t.announce(t.levels[level])), 700);
    return () => clearTimeout(timer);
  }, [level, hideMeter, t]);

  return (
    <div ref={ref} {...props} data-rssb="password-strength" data-level={level ?? undefined} className={cn("flex min-w-0 flex-col gap-8 font-sans", className)}>
      {hideMeter ? null : (
        <div data-part="meter" className="flex items-center gap-12">
          <div aria-hidden="true" className="flex min-w-0 flex-1 gap-8">
            {Array.from({ length: BARS }, (_, i) => (
              <span key={i} data-part="bar" data-filled={i < filled ? "" : undefined} className="h-progress-sm-height flex-1 overflow-hidden rounded-full bg-muted">
                <span className={cn("block h-full rounded-full bg-progress transition-[width] duration-fast ease-standard motion-reduce:transition-none", i < filled ? "w-full" : "w-0")} />
              </span>
            ))}
          </div>
          <span data-part="level" aria-hidden="true" className={cn("shrink-0 text-caption-medium", level ? colours[level].fg : "invisible")}>
            {level ? t.levels[level] : t.levels.strong}
          </span>
        </div>
      )}
      <p id={titleId} className={cn("m-0 text-caption-regular", colours.title.fg)}>
        {t.title}
      </p>
      <ul aria-labelledby={titleId} className="m-0 flex list-none flex-col gap-8 p-0">
        {rules.map((rule) => {
          const met = Boolean(value) && rule.test(value);
          return (
            <li key={rule.id} data-part="rule" data-met={met ? "" : undefined} className={cn("flex items-start gap-8 text-caption-regular", colours.rule.fg)}>
              <span aria-hidden="true" className={cn("mt-2 inline-flex shrink-0", met ? "text-success" : "text-icon-default")}>
                <Icon name={met ? "tick-circle" : "close-circle"} variant={met ? "bold" : "linear"} size={16} />
              </span>
              <span className="min-w-0 break-words">
                {rule.label}
                <span className="sr-only">, {met ? t.met : t.notMet}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
});
