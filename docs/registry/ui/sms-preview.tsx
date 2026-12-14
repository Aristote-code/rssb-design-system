"use client";

/**
 * RSSB SmsPreview: a text message RSSB sends, drawn as the member's phone shows it, in the two looks
 * people have (Android and iOS), with the facts a writer needs under the phones: characters used,
 * how many message parts that is, and which character, if any, makes it cost more.
 *
 * Compact (frame="none"): the thread alone, the bubbles on the platform's screen colour in a radius-xl
 * strip, then the facts at the start edge: for a drawer, a side panel or a list, where a whole phone would push the rest
 * below the fold.
 * Anatomy: one or two phones side by side (stacked below breakpoint-sm), each a plain outline (a
 * rounded rectangle in border-strong, sms-preview-phone-radius, sms-preview-phone-width wide) with a
 * status line (the time, signal bars and a battery as simple shapes): no maker's logo, no notch, the
 * system font stack (on a real phone it resolves to the platform's own face).
 *   Android: the stock messages app: a back arrow, a round avatar with the sender's first letter, the
 *   name; the time centred above the thread ("Today 14:02"); a received bubble with large rounded
 *   corners and the corner by the sender squared; the "Text message" field, inert, at the foot.
 *   iOS: the stock Messages app: the avatar and the name centred at the top; "Text Message" and the
 *   time centred above the thread; the grey received bubble with its tail; the inert field.
 * A short code ("4044") and the official address are drawn as each platform draws a tappable number
 * (its blue, underlined); nothing in the preview is really tappable.
 * The platforms' colours are not RSSB colours: they are this component's own tokens (bg-sms-*,
 * text-sms-*, border-sms-*), light and dark, set from Apple's published system colours (iOS) and
 * Material 3's published baseline roles (Android); see each token's note.
 *
 * The facts (under the phones, a status line): "112 characters · 1 message (160 per message)". A
 * message of the basic GSM set counts 160 characters for one part and 153 for each part when split
 * (the characters ^ { } [ ] ~ \ | € count twice); one character outside it (a curly quote, a long
 * dash, an accented letter the set lacks) turns the whole message into 70 and 67, and the facts name
 * it. Past maxParts (default 2) the line turns to the warning tone with its icon.
 *
 * Accessibility: a figure; the drawings are decoration (aria-hidden); the message is read as text
 * ("Text message from RSSB: ...") and the counts are a polite status line.
 *
 * Needs: icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs.
 */
const colours = {
  androidBubble: { bg: "bg-sms-android-bubble", fg: "text-sms-android-bubble" },
  androidLink: { bg: "bg-sms-android-bubble", fg: "text-sms-android-link" },
  iosBubble: { bg: "bg-sms-ios-bubble", fg: "text-sms-ios-bubble" },
  iosLink: { bg: "bg-sms-ios-bubble", fg: "text-sms-ios-link" },
  androidScreen: { bg: "bg-sms-android-screen", fg: "text-sms-android-bubble" },
  iosScreen: { bg: "bg-sms-ios-screen", fg: "text-sms-name" },
  meta: { bg: "bg-sms-android-screen", fg: "text-sms-meta" },
  androidField: { bg: "bg-sms-android-field", fg: "text-sms-meta" },
  iosMeta: { bg: "bg-sms-ios-screen", fg: "text-sms-ios-meta" },
  facts: { bg: "bg-surface", fg: "text-secondary" },
  over: { bg: "bg-surface", fg: "text-warning" },
};

export type SmsPlatform = "android" | "ios" | "both";

/** "phone" (default): the whole phone screen. "none": the message thread alone, for a side panel, a drawer or a list. */
export type SmsFrame = "phone" | "none";

/* ---- Counting ------------------------------------------------------------------------------------- */

/* The GSM 03.38 basic set, and its extension (each extension character takes two places). */
const GSM_BASIC = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM_EXTENDED = "^{}\\[~]|€\f";

/** What a character outside the basic set is called, so the writer can find it. */
function nameOf(ch: string): string {
  if ("‘’‚‛“”„".includes(ch)) return `the curly quote ${ch}`;
  if ("–—―".includes(ch)) return `the long dash ${ch}`;
  if (ch === "…") return "the ellipsis …";
  if (/\s/.test(ch)) return "a special space";
  if (/\p{L}/u.test(ch) && ch.normalize("NFD").length > 1) return `the accented letter ${ch}`;
  if (/\p{Extended_Pictographic}/u.test(ch)) return `the emoji ${ch}`;
  return `the character ${ch}`;
}

export type SmsCount = {
  /** Characters as the network counts them (an extension character counts twice; in UCS-2, UTF-16 units). */
  characters: number;
  /** How many message parts the network sends. */
  parts: number;
  /** "gsm" (160, then 153 per part) or "ucs2" (70, then 67). */
  encoding: "gsm" | "ucs2";
  /** Characters per part for this message: 160 or 70 for one part; 153 or 67 each when split. */
  perPart: number;
  /** The characters outside the basic set, named ("the curly quote ’"), first ones first. */
  outside: string[];
};

/** Counts a text message as the network does. */
export function countSms(text: string): SmsCount {
  const chars = [...text];
  const outside = [...new Set(chars.filter((c) => !GSM_BASIC.includes(c) && !GSM_EXTENDED.includes(c)))];
  if (outside.length === 0) {
    const characters = chars.reduce((n, c) => n + (GSM_EXTENDED.includes(c) ? 2 : 1), 0);
    const parts = characters <= 160 ? 1 : Math.ceil(characters / 153);
    return { characters, parts: Math.max(1, parts), encoding: "gsm", perPart: parts > 1 ? 153 : 160, outside: [] };
  }
  const characters = text.length;
  const parts = characters <= 70 ? 1 : Math.ceil(characters / 67);
  return { characters, parts: Math.max(1, parts), encoding: "ucs2", perPart: parts > 1 ? 67 : 70, outside: outside.slice(0, 3).map(nameOf) };
}

/* ---- Words -------------------------------------------------------------------------------------------- */

export type SmsPreviewText = {
  /** How the message is read: "Text message from RSSB: ...". */
  read: (sender: string, message: string) => string;
  /** The count line. */
  count: (c: SmsCount) => string;
  /** Why it costs more, when a character is outside the basic set. */
  outside: (names: string[]) => string;
  /** Past the product's limit. */
  over: (parts: number, max: number) => string;
  /** The inert fields' placeholders, as each platform writes them. */
  androidField: string;
  iosField: string;
  /** Above the iOS thread. */
  iosKind: string;
  /** Under each phone. */
  android: string;
  ios: string;
};

export const defaultSmsPreviewText: SmsPreviewText = {
  read: (sender, message) => `Text message from ${sender}: ${message}`,
  count: (c) => `${c.characters} characters · ${c.parts} ${c.parts === 1 ? "message" : "messages"} (${c.encoding === "gsm" ? (c.parts > 1 ? "153 each when split" : "160 per message") : c.parts > 1 ? "67 each when split" : "70 per message"})`,
  outside: (names) => `${names.join(", ")} ${names.length === 1 ? "is" : "are"} outside the basic set, so each message holds 70 characters, not 160.`,
  over: (parts, max) => `${parts} messages: more than the ${max} this product sends. Shorten it.`,
  androidField: "Text message",
  iosField: "Text Message",
  iosKind: "Text Message",
  android: "Android",
  ios: "iPhone",
};

/* ---- Drawing ---------------------------------------------------------------------------------------------- */

/* A short code or the official address, drawn as the platform draws a tappable number. */
function Linked({ text, codes, linkClass }: { text: string; codes: string[]; linkClass: string }) {
  const escaped = codes.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${[...escaped.map((c) => `\\b${c}\\b`), "https?://[^\\s]+", "www\\.rssb\\.rw[^\\s]*"].join("|")})`, "g");
  const pieces = text.split(re);
  return (
    <>
      {pieces.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} data-part="link" className={cn("underline underline-offset-2", linkClass)}>
            {p.replace(/[.,]$/, "")}
            {/[.,]$/.test(p) ? <span className="no-underline">{p.slice(-1)}</span> : null}
          </span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  );
}

/* The status line both phones share: the time, signal bars and a battery, as simple shapes. */
function StatusLine({ clock, tone }: { clock: string; tone: string }) {
  return (
    <div data-part="status-line" className={cn("flex items-center justify-between px-24 pb-4 pt-12 text-caption-bold", tone)}>
      <span className="tabular-nums">{clock}</span>
      <span className="flex items-center gap-4">
        <span className="flex items-end gap-2" data-part="signal">
          {["h-4", "h-8", "h-8", "h-12"].map((h, i) => (
            <span key={i} className={cn("w-2 rounded-sm bg-current", h)} />
          ))}
        </span>
        <span data-part="battery" className="flex h-12 w-24 items-center rounded-sm border border-solid border-current p-2">
          <span className="h-full w-16 rounded-sm bg-current" />
        </span>
      </span>
    </div>
  );
}

function Phone({ children, screen, label }: { children: React.ReactNode; screen: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-8">
      <div
        data-part="phone"
        className={cn(
          "flex w-sms-preview-phone-width max-w-full min-h-sms-preview-phone-min-height flex-col overflow-hidden rounded-sms-preview-phone-radius border-rim-width border-solid border-strong",
          screen,
        )}
      >
        {children}
      </div>
      <span data-part="platform" className={cn("text-caption-medium", colours.facts.fg)}>
        {label}
      </span>
    </div>
  );
}

/* frame="none": the thread alone, the bubbles on the platform's screen colour in a radius-xl strip
   (so the iOS tail still meets its screen), with no phone, status line, contact row or composer. The
   platform's name shows under it only when both looks are side by side. */
function Bare({ children, screen, label, showLabel }: { children: React.ReactNode; screen: string; label: string; showLabel: boolean }) {
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-8">
      <div data-part="thread" className={cn("flex w-full flex-col gap-8 rounded-xl p-12", screen)}>
        {children}
      </div>
      {showLabel ? (
        <span data-part="platform" className={cn("text-caption-medium", colours.facts.fg)}>
          {label}
        </span>
      ) : null}
    </div>
  );
}

type DrawingProps = { sender: string; time: string; clock: string; messages: string[]; codes: string[]; t: SmsPreviewText; frame: SmsFrame; showLabel: boolean };

function Android({ sender, time, clock, messages, codes, t, frame, showLabel }: DrawingProps) {
  const bubbles = messages.map((m, i) => (
    <p
      key={i}
      data-part="bubble"
      className={cn(
        "m-0 max-w-[85%] self-start whitespace-pre-wrap break-words rounded-xl px-16 py-12 text-caption-regular [border-end-start-radius:var(--rssb-radius-sm)]",
        colours.androidBubble.bg,
        colours.androidBubble.fg,
      )}
    >
      <Linked text={m} codes={codes} linkClass={colours.androidLink.fg} />
    </p>
  ));
  if (frame === "none")
    return (
      <Bare screen={colours.androidScreen.bg} label={t.android} showLabel={showLabel}>
        {bubbles}
      </Bare>
    );
  return (
    <Phone screen={colours.androidScreen.bg} label={t.android}>
      <StatusLine clock={clock} tone={colours.meta.fg} />
      <div data-part="header" className="flex items-center gap-12 px-16 py-8">
        <span className={cn("inline-flex", colours.androidScreen.fg)}>
          <Icon name="arrow-left" size={20} />
        </span>
        <span className="flex size-32 shrink-0 items-center justify-center rounded-full bg-avatar text-caption-bold text-avatar">{sender.charAt(0)}</span>
        <span className={cn("text-content-accent", colours.androidScreen.fg)}>{sender}</span>
      </div>
      <div data-part="thread" className="flex flex-1 flex-col justify-end gap-8 px-12 pb-12">
        <p className={cn("m-0 self-center text-caption-regular", colours.meta.fg)}>{time}</p>
        {bubbles}
      </div>
      <div data-part="field" className="px-12 pb-16">
        <div className={cn("flex min-h-control-md-height items-center rounded-full px-16 text-caption-regular", colours.androidField.bg, colours.androidField.fg)}>{t.androidField}</div>
      </div>
    </Phone>
  );
}

function Ios({ sender, time, clock, messages, codes, t, frame, showLabel }: DrawingProps) {
  const bubbles = messages.map((m, i) => (
    <p
      key={i}
      data-part="bubble"
      className={cn(
        // The tail, one curve: a square of bubble colour fills the bubble's lower start corner and runs
        // 8 past its edge; a screen-coloured block beside it, rounded 16 at its lower end corner, cuts the
        // tail's outer edge. The cut meets the bubble's straight edge at a tangent, so there is no notch.
        "relative m-0 max-w-[85%] self-start whitespace-pre-wrap break-words rounded-xl px-12 py-8 text-caption-regular",
        "before:absolute before:bottom-0 before:-start-8 before:h-16 before:w-24 before:rounded-es-sm before:bg-sms-ios-bubble before:content-['']",
        "after:absolute after:bottom-0 after:-start-24 after:h-16 after:w-24 after:bg-sms-ios-screen after:content-[''] after:[border-end-end-radius:var(--rssb-space-16)]",
        colours.iosBubble.bg,
        colours.iosBubble.fg,
      )}
    >
      <span className="relative">
        <Linked text={m} codes={codes} linkClass={colours.iosLink.fg} />
      </span>
    </p>
  ));
  if (frame === "none")
    return (
      <Bare screen={colours.iosScreen.bg} label={t.ios} showLabel={showLabel}>
        {bubbles}
      </Bare>
    );
  return (
    <Phone screen={colours.iosScreen.bg} label={t.ios}>
      <StatusLine clock={clock} tone={colours.iosMeta.fg} />
      <div data-part="header" className="flex flex-col items-center gap-4 border-b border-solid border-sms-ios-field px-16 pb-8 pt-4">
        <span className="flex size-40 items-center justify-center rounded-full bg-avatar text-content-bold text-avatar">{sender.charAt(0)}</span>
        <span className={cn("text-caption-regular", colours.iosScreen.fg)}>{sender}</span>
      </div>
      <div data-part="thread" className="flex flex-1 flex-col justify-end gap-8 px-16 pb-12 pt-12">
        <p className={cn("m-0 self-center text-center text-caption-regular", colours.iosMeta.fg)}>
          {t.iosKind}
          <br />
          {time}
        </p>
        {bubbles}
      </div>
      <div data-part="field" className="px-12 pb-16">
        <div className={cn("flex min-h-control-sm-height items-center rounded-full border border-solid border-sms-ios-field px-16 text-caption-regular", colours.iosMeta.fg)}>{t.iosField}</div>
      </div>
    </Phone>
  );
}

/* ---- SmsPreview ---------------------------------------------------------------------------------------------- */

export type SmsPreviewProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** The message as sent, one string per bubble (usually one). Start with who it is from: "RSSB: ...". */
  messages: string[];
  /** The sender's name as the phone shows it. Default "RSSB". */
  sender?: string;
  /** The time above the thread, as the phone writes it: "Today 14:02". */
  time?: string;
  /** The clock in the status line: "14:02". */
  clock?: string;
  /** "both" (default): the Android and the iOS look side by side, stacked on a phone. "android" or "ios": one. */
  platform?: SmsPlatform;
  /** The most message parts the product sends; past it the count line turns to the warning tone. Default 2. */
  maxParts?: number;
  /** Numbers drawn as the platform draws a tappable number. Default ["4044"], the RSSB short code. */
  shortCodes?: string[];
  /** The words, from the translation files; English by default. */
  text?: Partial<SmsPreviewText>;
  /** "phone" (default): drawn in the phone, with its status line, contact and composer, for writing and checking a message. "none": the bubbles alone on the platform's screen colour, compact, for a drawer, a side panel or a list of messages. */
  frame?: SmsFrame;
  /** The message as the network counts it, one string per bubble, when the bubbles show it masked: staff see a sign-in code as "••••••", but the count must be the code's. Defaults to messages. */
  countAs?: string[];
};

/** A text message drawn as Android and iOS show it, with its character and message-part count. */
export const SmsPreview = React.forwardRef<HTMLElement, SmsPreviewProps>(function SmsPreview(
  { messages, sender = "RSSB", time = "Today 14:02", clock = "14:02", platform = "both", frame = "phone", maxParts = 2, shortCodes = ["4044"], text, countAs, className, ...props },
  ref,
) {
  const t = { ...defaultSmsPreviewText, ...text };
  const counts = messages.map((m, i) => countSms(countAs?.[i] ?? m));
  const over = counts.some((c) => c.parts > maxParts);
  const outside = [...new Set(counts.flatMap((c) => c.outside))];
  const drawing = { sender, time, clock, messages, codes: shortCodes, t, frame, showLabel: frame === "phone" || platform === "both" };
  return (
    <figure ref={ref} {...props} data-rssb="sms-preview" data-platform={platform} data-frame={frame} data-over={over ? "" : undefined} className={cn("m-0 flex min-w-0 flex-col gap-16 font-sans", className)}>
      <div aria-hidden="true" data-part="phones" className={cn("grid justify-items-center", frame === "none" ? "gap-16" : "gap-24", platform === "both" && "sm:grid-cols-2")}>
        {platform !== "ios" ? <Android {...drawing} /> : null}
        {platform !== "android" ? <Ios {...drawing} /> : null}
      </div>
      <p className="sr-only">{messages.map((m) => t.read(sender, m)).join(" ")}</p>
      <figcaption data-part="facts" className={cn("text-caption-regular", frame === "none" && platform !== "both" ? "text-start" : "text-center", colours.facts.fg)}>
        {/* Centred under the phones; in the compact look of one platform, at the start, under the bubble's edge. */}
        <div role="status" className={cn("flex flex-col gap-4", frame === "none" && platform !== "both" ? "items-start" : "items-center")}>
        {counts.map((c, i) => (
          <span key={i} data-part="count" className="tabular-nums">
            {t.count(c)}
          </span>
        ))}
        {outside.length ? <span data-part="outside">{t.outside(outside)}</span> : null}
        {over ? (
          <span data-part="over" className={cn("inline-flex items-center gap-4 text-caption-medium", colours.over.fg)}>
            <Icon name="status-warning" size={16} />
            {t.over(Math.max(...counts.map((c) => c.parts)), maxParts)}
          </span>
        ) : null}
        </div>
      </figcaption>
    </figure>
  );
});
