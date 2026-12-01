/**
 * RSSB email: the parts an email is made of, and EmailTemplate, which turns them into the complete
 * HTML document a mail client receives (and toText, its plain-text twin).
 *
 * Not a React screen component: a product's mail job calls these functions (in Node, a worker or an
 * edge function) and sends the result. A product never writes a table: it composes the parts.
 *
 *   EmailLayout     the whole email: subject, preheader (the hidden first line), the parts of the
 *                   body card, the footer
 *   EmailHeader     the RSSB logo (a hosted PNG with alt text, sized in attributes), centred above the card
 *   EmailIllustration an optional picture band at the top of the card (72 to 96 high, on bg-subtle)
 *   EmailHeading    the one heading (feature-bold)
 *   EmailText       a paragraph (content-regular, text-primary); the greeting is EmailText with greeting
 *   EmailInset      the reference box (label over the value, bold) or a short notice, on bg-subtle
 *   EmailDetails    label and value rows (an amount, a date, a reference)
 *   EmailSteps      numbered steps
 *   EmailButton     the one button: a padded table cell (Outlook draws it), bg-primary, 44 high
 *   EmailSubcopy    under a rule: the button's address written out, for clients that drop the button
 *   EmailSignoff    "Kind regards," and who
 *   EmailFooter     who sent this and why, how to reach RSSB, the postal address; quiet text on the page
 *
 * The skeleton (Postmark's open transactional templates): masthead, greeting, two or three short
 * paragraphs, at most one boxed call-out, one centred button, sign-off, sub-copy under a rule, footer.
 * The restraint (GOV.UK Notify): one heading, plain paragraphs, no italics, bold only for the greeting
 * and a figure a person must find again (a reference, an amount, a date), links written out in full.
 *
 * HTML rules (what every mail client draws): table layout, 600 wide and fluid below; inline styles
 * only (the one <style> block holds the dark colours and nothing that lays anything out); the system
 * font stack (web fonts do not load); every colour a literal from email-tokens.ts, which npm run
 * tokens writes from tokens/tokens.json; every image hosted (https) with alt, width and height; every
 * link absolute https. A mail button is a flat bg-primary cell: gradients are unreliable in mail
 * clients (the screen Button's gradient is not copied).
 *
 * Needs: email-tokens.ts beside this file (generated). No package.
 */
import { EMAIL_DARK, EMAIL_FONT, EMAIL_LIGHT, EMAIL_RADIUS, EMAIL_SPACE, EMAIL_TYPE } from "./email-tokens";

/* ---- Content ------------------------------------------------------------------------------------ */

/** Inline content of a paragraph: text, a bold figure a person must find again, or a link written out. */
export type EmailInline = string | { strong: string } | { link: string };

/** One part of an email: its HTML (a block inside the card) and its plain-text twin. */
export type EmailPart = { kind: string; html: string; text: string };

const L = EMAIL_LIGHT;
const S = EMAIL_SPACE;
const T = EMAIL_TYPE;

/** Escapes text for HTML. */
export function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
const font = EMAIL_FONT.replace(/"/g, "'");
const typeStyle = (t: { size: number; lineHeight: number; weight: number }) => `font-family:${font};font-size:${t.size}px;line-height:${t.lineHeight}px;font-weight:${t.weight}`;

function assertHttps(url: string, what: string) {
  if (!/^https:\/\//.test(url)) throw new Error(`RSSB email: ${what} must be an absolute https address (got "${url}")`);
}
function assertAsset(url: string, what: string) {
  // Images are hosted (https). A docs preview may use a site-relative path ("/email/..."), shown inside the docs only.
  if (!/^https:\/\//.test(url) && !/^\/[\w/.-]+$/.test(url)) throw new Error(`RSSB email: ${what} must be a hosted https image (got "${url}")`);
}

/* The address written out: without the scheme, as people read it. */
const shown = (url: string) => url.replace(/^https:\/\//, "").replace(/\/$/, "");

function inlineHtml(parts: EmailInline[]) {
  return parts
    .map((p) => {
      if (typeof p === "string") return escapeHtml(p);
      if ("strong" in p) return `<strong style="font-weight:700;color:${L.text}" class="rssb-text">${escapeHtml(p.strong)}</strong>`;
      assertHttps(p.link, "a link");
      return `<a href="${escapeHtml(p.link)}" style="color:${L.link};text-decoration:underline;word-break:break-word;overflow-wrap:anywhere" class="rssb-link">${escapeHtml(shown(p.link))}</a>`;
    })
    .join("");
}
function inlineText(parts: EmailInline[]) {
  return parts.map((p) => (typeof p === "string" ? p : "strong" in p ? p.strong : p.link)).join("");
}
const block = (inner: string, bottom: number = S.s16) => `<tr><td style="padding:0 0 ${bottom}px 0">${inner}</td></tr>`;

/* ---- Parts ---------------------------------------------------------------------------------------- */

/** The one heading of the email (feature-bold, text-primary). Says what the email is about in a few words. */
export function EmailHeading(text: string): EmailPart {
  return {
    kind: "heading",
    html: block(`<h1 style="margin:0;${typeStyle(T.featureBold)};color:${L.text}" class="rssb-text">${escapeHtml(text)}</h1>`, S.s24),
    text: `${text}\n${"=".repeat(Math.min(text.length, 60))}`,
  };
}

/** A paragraph. greeting: the "Dear Aline," line, in bold (the one other bold the restraint allows). */
export function EmailText(content: EmailInline | EmailInline[], options: { greeting?: boolean } = {}): EmailPart {
  const parts = Array.isArray(content) ? content : [content];
  const style = options.greeting ? T.contentBold : T.contentRegular;
  return {
    kind: options.greeting ? "greeting" : "text",
    html: block(`<p style="margin:0;${typeStyle(style)};color:${L.text}" class="rssb-text">${inlineHtml(parts)}</p>`),
    text: inlineText(parts),
  };
}

/** The reference box (label over the value, bold, as the result pop-ups show it) or a short notice (text only). On bg-subtle, radius-sm. At most one per email. */
export function EmailInset(content: { label: string; value: string } | { notice: EmailInline[] }): EmailPart {
  const inner =
    "label" in content
      ? `<p style="margin:0 0 ${S.s4}px 0;${typeStyle(T.captionRegular)};color:${L.secondary}" class="rssb-secondary">${escapeHtml(content.label)}</p><p style="margin:0;${typeStyle(T.contentBold)};color:${L.text};letter-spacing:0.5px" class="rssb-text">${escapeHtml(content.value)}</p>`
      : `<p style="margin:0;${typeStyle(T.contentRegular)};color:${L.text}" class="rssb-text">${inlineHtml(content.notice)}</p>`;
  return {
    kind: "inset",
    html: block(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td style="background-color:${L.subtle};border:1px solid ${L.subtle};border-radius:${EMAIL_RADIUS.sm}px;padding:${S.s12}px ${S.s16}px" class="rssb-inset">${inner}</td></tr></table>`,
      S.s24,
    ),
    text: "label" in content ? `${content.label}: ${content.value}` : inlineText(content.notice),
  };
}

/** Label and value rows: the facts of a payment or a decision. Values are bold only when they are the figure a person must find again (strong). */
export function EmailDetails(rows: Array<{ label: string; value: string; strong?: boolean }>): EmailPart {
  const tr = rows
    .map(
      (r, i) =>
        `<tr><td style="padding:${S.s8}px 0;${i ? `border-top:1px solid ${L.divider};` : ""}${typeStyle(T.captionRegular)};color:${L.secondary};vertical-align:top" class="rssb-secondary rssb-divider">${escapeHtml(r.label)}</td><td align="right" style="padding:${S.s8}px 0 ${S.s8}px ${S.s16}px;${i ? `border-top:1px solid ${L.divider};` : ""}${typeStyle(r.strong ? T.contentBold : T.contentRegular)};color:${L.text};text-align:right;vertical-align:top" class="rssb-text rssb-divider">${escapeHtml(r.value)}</td></tr>`,
    )
    .join("");
  return {
    kind: "details",
    html: block(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${tr}</table>`, S.s24),
    text: rows.map((r) => `${r.label}: ${r.value}`).join("\n"),
  };
}

/** Numbered steps: what the person does next, in order. */
export function EmailSteps(steps: EmailInline[][]): EmailPart {
  const tr = steps
    .map(
      (s, i) =>
        `<tr><td style="padding:0 ${S.s8}px ${S.s8}px 0;width:${S.s24}px;vertical-align:top;${typeStyle(T.contentBold)};color:${L.text}" class="rssb-text">${i + 1}.</td><td style="padding:0 0 ${S.s8}px 0;vertical-align:top;${typeStyle(T.contentRegular)};color:${L.text}" class="rssb-text">${inlineHtml(s)}</td></tr>`,
    )
    .join("");
  return {
    kind: "steps",
    html: block(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${tr}</table>`, S.s16),
    text: steps.map((s, i) => `${i + 1}. ${inlineText(s)}`).join("\n"),
  };
}

/** The one button: a verb and a noun ("Follow your application"), to an absolute https address. A padded table cell that Outlook draws, bg-primary, 44 high, centred. */
export function EmailButton(label: string, href: string): EmailPart {
  assertHttps(href, "the button's address");
  const pad = Math.round((44 - T.contentBold.lineHeight) / 2);
  return {
    kind: "button",
    html: block(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:${S.s8}px 0"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${L.action}" style="background-color:${L.action};border-radius:${EMAIL_RADIUS.md}px;mso-padding-alt:${pad}px ${S.s24}px" class="rssb-action"><a href="${escapeHtml(href)}" style="display:inline-block;padding:${pad}px ${S.s24}px;${typeStyle(T.contentBold)};color:${L.onAction};text-decoration:none;border-radius:${EMAIL_RADIUS.md}px" class="rssb-on-action">${escapeHtml(label)}</a></td></tr></table></td></tr></table>`,
      S.s24,
    ),
    text: `${label}: ${href}`,
  };
}

/** Under a rule, after the sign-off: the button's address written out, for a client that drops the button. */
export function EmailSubcopy(lead: string, href: string): EmailPart {
  assertHttps(href, "the sub-copy's address");
  return {
    kind: "subcopy",
    html: `<tr><td style="padding:${S.s24}px 0 0 0;border-top:1px solid ${L.divider}" class="rssb-divider"><p style="margin:0;${typeStyle(T.captionRegular)};color:${L.secondary}" class="rssb-secondary">${escapeHtml(lead)} ${inlineHtml([{ link: href }])}</p></td></tr>`,
    // The text twin already carries the address after the button's label: not twice.
    text: "",
  };
}

/** "Kind regards," then who signs: a team, never a person's private details. */
export function EmailSignoff(closing: string, from: string): EmailPart {
  return {
    kind: "signoff",
    html: block(`<p style="margin:0;${typeStyle(T.contentRegular)};color:${L.text}" class="rssb-text">${escapeHtml(closing)}<br>${escapeHtml(from)}</p>`, S.s24),
    text: `${closing}\n${from}`,
  };
}

/** An optional picture band at the top of the card: a hosted image with alt text, 72 to 96 high, centred on bg-subtle. Decorative pictures take alt="". */
export function EmailIllustration(image: { src: string; alt: string; width: number; height: number }): EmailPart {
  assertAsset(image.src, "the picture");
  if (image.height < 72 || image.height > 96) throw new Error("RSSB email: the picture band is 72 to 96 high");
  return {
    kind: "illustration",
    html: block(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="background-color:${L.subtle};border-radius:${EMAIL_RADIUS.md}px;padding:${S.s24}px" class="rssb-subtle"><img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}" style="display:block;border:0;outline:none;text-decoration:none;height:${image.height}px;width:${image.width}px"></td></tr></table>`,
      S.s24,
    ),
    text: "",
  };
}

/* ---- Header and footer ---------------------------------------------------------------------------- */

/** Who sends RSSB email and from where: the masthead and the footer read it. */
export type EmailSender = {
  /** "RSSB": the sender's name, also the logo's alt text with "logo" after it. */
  name: string;
  /** The full name, written once in the footer: "Rwanda Social Security Board". */
  fullName: string;
  /** The hosted logo (PNG, https), drawn 69 by 64. */
  logoSrc: string;
  /** The postal address, one line. */
  address: string;
  /** The website, https. */
  website: string;
  /** The short code to call, free. */
  phone: string;
};

/** The RSSB logo, centred above the card. */
export function EmailHeader(sender: EmailSender): string {
  assertAsset(sender.logoSrc, "the logo");
  return `<tr><td align="center" style="padding:${S.s8}px 0 ${S.s24}px 0"><img src="${escapeHtml(sender.logoSrc)}" alt="${escapeHtml(sender.name)} logo" width="69" height="64" style="display:block;border:0;outline:none;text-decoration:none;width:69px;height:64px"></td></tr>`;
}

/** The footer: why the person got this email, how to reach RSSB, the postal address. Quiet text on the page, centred, with no bar or fill. */
export function EmailFooter(sender: EmailSender, why: string): { html: string; text: string } {
  assertHttps(sender.website, "the website");
  const line = (inner: string, last = false) => `<p style="margin:0 0 ${last ? 0 : S.s8}px 0;${typeStyle(T.captionRegular)};color:${L.secondary}" class="rssb-secondary">${inner}</p>`;
  const html = `<tr><td align="center" style="padding:${S.s24}px ${S.s16}px 0 ${S.s16}px;text-align:center">${line(escapeHtml(why))}${line(`Questions? Call ${escapeHtml(sender.phone)} free, or visit ${inlineHtml([{ link: sender.website }])}`)}${line(`${escapeHtml(sender.fullName)}, ${escapeHtml(sender.address)}`, true)}</td></tr>`;
  const text = `${why}\nQuestions? Call ${sender.phone} free, or visit ${sender.website}\n${sender.fullName}, ${sender.address}`;
  return { html, text };
}

/* ---- Layout and the document ------------------------------------------------------------------------ */

export type EmailLayout = {
  /** The subject line: what happened, in a few words, with the reference when there is one. */
  subject: string;
  /** The first line clients show beside the subject (hidden in the email): the one fact the person needs. */
  preheader: string;
  /** The page language: "en", "rw" or "fr". */
  lang?: string;
  sender: EmailSender;
  /** The body card's parts, in the Postmark order: illustration, greeting, heading or text, inset or details or steps, button, sign-off, sub-copy. */
  parts: EmailPart[];
  /** Why the person got this email (the footer's first line). */
  why: string;
};

const DARK_CSS = (() => {
  const D = EMAIL_DARK;
  return [
    `.rssb-page{background-color:${D.page}!important}`,
    `.rssb-card{background-color:${D.surface}!important;border-color:${D.divider}!important}`,
    `.rssb-text{color:${D.text}!important}`,
    `.rssb-secondary{color:${D.secondary}!important}`,
    `.rssb-link{color:${D.link}!important}`,
    `.rssb-subtle{background-color:${D.subtle}!important}`,
    `.rssb-inset{background-color:${D.subtle}!important;border-color:${D.divider}!important}`,
    `.rssb-divider{border-color:${D.divider}!important}`,
    `.rssb-action{background-color:${D.action}!important}`,
    `.rssb-on-action{color:${D.onAction}!important}`,
  ].join("");
})();

/** Checks the rules a product could break by composing parts: one heading, one button, one inset. */
function checkLayout(layout: EmailLayout) {
  const count = (kind: string) => layout.parts.filter((p) => p.kind === kind).length;
  if (count("heading") > 1) throw new Error("RSSB email: one heading per email");
  if (count("button") > 1) throw new Error("RSSB email: one button per email (one job per email)");
  if (count("inset") > 1) throw new Error("RSSB email: at most one boxed call-out per email");
  if (count("button") === 1 && count("subcopy") === 0) throw new Error("RSSB email: a button needs its address written out under the rule (EmailSubcopy)");
  if (/\p{Extended_Pictographic}/u.test(layout.parts.map((p) => p.text).join(" ") + layout.subject)) throw new Error("RSSB email: no emoji");
}

/** The complete HTML document a mail client receives. */
export function EmailTemplate(layout: EmailLayout): string {
  checkLayout(layout);
  const lang = layout.lang ?? "en";
  const parts = layout.parts.filter((p) => p.kind !== "subcopy");
  const sub = layout.parts.find((p) => p.kind === "subcopy");
  const footer = EmailFooter(layout.sender, layout.why);
  // The preheader: hidden in the email, shown by the inbox beside the subject. Padded so the inbox
  // does not pull body text into it.
  const filler = "&#8199;&#65279;&#847; ".repeat(40);
  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(layout.subject)}</title>
<style>:root{color-scheme:light dark;supported-color-schemes:light dark}@media (prefers-color-scheme: dark){${DARK_CSS}}</style>
</head>
<body style="margin:0;padding:0;width:100%;background-color:${L.page};-webkit-text-size-adjust:100%" class="rssb-page">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${L.page}">${escapeHtml(layout.preheader)}${filler}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${L.page}" class="rssb-page">
<tr><td align="center" style="padding:${S.s24}px ${S.s12}px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;margin:0 auto">
${EmailHeader(layout.sender)}
<tr><td style="background-color:${L.surface};border:1px solid ${L.divider};border-radius:${EMAIL_RADIUS.lg}px;padding:${S.s32}px ${S.s24}px" class="rssb-card">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${parts.map((p) => p.html).join("\n")}
${sub ? sub.html : ""}
</table>
</td></tr>
${footer.html}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`;
}

/** The plain-text twin: the same parts as text, for clients that show only that. Links written out in full. */
export function toText(layout: EmailLayout): string {
  checkLayout(layout);
  const body = layout.parts
    .map((p) => (p.kind === "subcopy" ? `----\n${p.text}` : p.text))
    .filter(Boolean)
    .join("\n\n");
  return `${layout.sender.name}\n\n${body}\n\n----\n${EmailFooter(layout.sender, layout.why).text}\n`;
}

/** Both forms and the subject, ready to send. */
export function renderEmail(layout: EmailLayout) {
  return { subject: layout.subject, preheader: layout.preheader, html: EmailTemplate(layout), text: toText(layout) };
}
