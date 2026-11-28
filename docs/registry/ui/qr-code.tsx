"use client";
/**
 * RSSB QrCode: a QR code for a payment reference, a member card or a verification link, with the
 * same value as text under it (the fallback when a camera cannot read the code), a Copy button and a
 * Download button that saves the code as a PNG.
 *
 *   plate     the code on a bg-qr plate (white in both themes) with a border-default edge and
 *             radius-md; modules in text-qr (near-black in both themes), the 4-module quiet zone
 *             inside the plate. A role="img" <svg> named by `label` and the value
 *   label     what the code is (caption-medium, text-secondary): "Payment reference"
 *   value     the text fallback (highlight-medium, text-primary), selectable, wraps anywhere
 *   description  one line on how to use it (caption-regular, text-muted)
 *   actions   Copy (outline sm, copy then tick-circle for two seconds, announced) and Download
 *             (outline sm, document-download), or your own Buttons
 *
 * Sizes: sm 128, md 160 (default), lg 200; the module size follows the version. layout="stacked"
 * (default) centres the text under the code; layout="inline" puts it beside the code from the sm
 * breakpoint (a member card, a receipt footer).
 *
 * The encoder is in this file (no dependency): ISO/IEC 18004 byte mode (UTF-8), versions 1 to 40,
 * error correction L, M (default), Q or H, the eight masks scored by the standard's penalty rules.
 * A value too long for version 40 at the chosen level shows the text fallback only, with the
 * `tooLong` message.
 *
 * Needs: icon.tsx and icon-data.ts, button.tsx, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";

/* ---- Encoder ------------------------------------------------------------------------------------ */

/** L recovers about 7% of the code, M 15% (default), Q 25%, H 30%. Use H when a logo or wear may cover part of it. */
export type QrErrorCorrection = "L" | "M" | "Q" | "H";

const ECL_INDEX: Record<QrErrorCorrection, number> = { L: 0, M: 1, Q: 2, H: 3 };
const ECL_FORMAT: Record<QrErrorCorrection, number> = { L: 1, M: 0, Q: 3, H: 2 };
// prettier-ignore
const ECC_PER_BLOCK = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];
// prettier-ignore
const ECC_BLOCKS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];

const rawModules = (ver: number) => {
  let r = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const n = Math.floor(ver / 7) + 2;
    r -= (25 * n - 10) * n - 55;
    if (ver >= 7) r -= 36;
  }
  return r;
};
const dataCodewords = (ver: number, e: number) => Math.floor(rawModules(ver) / 8) - ECC_PER_BLOCK[e][ver] * ECC_BLOCKS[e][ver];

const gfMul = (x: number, y: number) => {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
};
function rsDivisor(degree: number) {
  const r = new Array<number>(degree).fill(0);
  r[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < r.length; j++) {
      r[j] = gfMul(r[j], root);
      if (j + 1 < r.length) r[j] ^= r[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return r;
}
function rsRemainder(data: number[], divisor: number[]) {
  const r = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ (r.shift() as number);
    r.push(0);
    divisor.forEach((c, i) => (r[i] ^= gfMul(c, factor)));
  }
  return r;
}

/** The module matrix of a value (true = dark), without the quiet zone; null when the value does not fit version 40. */
export function encodeQr(value: string, level: QrErrorCorrection = "M"): boolean[][] | null {
  const e = ECL_INDEX[level];
  const bytes = Array.from(new TextEncoder().encode(value));
  let ver = 1;
  for (; ver <= 40; ver++) if (4 + (ver <= 9 ? 8 : 16) + bytes.length * 8 <= dataCodewords(ver, e) * 8) break;
  if (ver > 40) return null;

  // Data bits: byte mode, the count, the bytes, a terminator, then pad bytes.
  const bits: number[] = [];
  const put = (v: number, n: number) => {
    for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1);
  };
  put(4, 4);
  put(bytes.length, ver <= 9 ? 8 : 16);
  bytes.forEach((b) => put(b, 8));
  const capacity = dataCodewords(ver, e) * 8;
  put(0, Math.min(4, capacity - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

  // Error correction per block, then interleave.
  const numBlocks = ECC_BLOCKS[e][ver];
  const eccLen = ECC_PER_BLOCK[e][ver];
  const raw = Math.floor(rawModules(ver) / 8);
  const numShort = numBlocks - (raw % numBlocks);
  const shortLen = Math.floor(raw / numBlocks);
  const divisor = rsDivisor(eccLen);
  const blocks: number[][] = [];
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const dat = data.slice(k, k + shortLen - eccLen + (i < numShort ? 0 : 1));
    k += dat.length;
    const ecc = rsRemainder(dat, divisor);
    if (i < numShort) dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  const codewords: number[] = [];
  for (let i = 0; i < blocks[0].length; i++)
    blocks.forEach((b, j) => {
      if (i !== shortLen - eccLen || j >= numShort) codewords.push(b[i]);
    });

  // Function patterns.
  const size = ver * 4 + 17;
  const m = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const fn = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => {
    m[y][x] = dark;
    fn[y][x] = true;
  };
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
      }
  };
  finder(3, 3);
  finder(size - 4, 3);
  finder(3, size - 4);
  if (ver > 1) {
    const n = Math.floor(ver / 7) + 2;
    const step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2;
    const pos = [6];
    for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
    pos.forEach((y, i) =>
      pos.forEach((x, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) return;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }),
    );
  }
  const format = (mask: number) => {
    const d = (ECL_FORMAT[level] << 3) | mask;
    let rem = d;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const b = ((d << 10) | rem) ^ 0x5412;
    const bit = (i: number) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  format(0);
  if (ver >= 7) {
    let rem = ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const b = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((b >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const c = Math.floor(i / 3);
      set(a, c, dark);
      set(c, a, dark);
    }
  }

  // Codewords, in the zigzag from the bottom right.
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let v = 0; v < size; v++)
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? size - 1 - v : v;
        if (!fn[y][x] && i < codewords.length * 8) {
          m[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
  }

  // The mask with the lowest penalty.
  const invert = (mask: number, x: number, y: number) =>
    [
      (x + y) % 2 === 0,
      y % 2 === 0,
      x % 3 === 0,
      (x + y) % 3 === 0,
      (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      ((x * y) % 2) + ((x * y) % 3) === 0,
      (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
      (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
    ][mask];
  const applyMask = (mask: number) => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && invert(mask, x, y)) m[y][x] = !m[y][x];
  };
  const penalty = () => {
    let score = 0;
    const lines = (get: (a: number, b: number) => boolean) => {
      for (let a = 0; a < size; a++) {
        let colour = false;
        let run = 0;
        const hist = [0, 0, 0, 0, 0, 0, 0];
        const push = (len: number) => {
          if (hist[0] === 0) len += size;
          hist.pop();
          hist.unshift(len);
        };
        const count = () => {
          const n = hist[1];
          const core = n > 0 && hist[2] === n && hist[3] === n * 3 && hist[4] === n && hist[5] === n;
          return (core && hist[0] >= n * 4 && hist[6] >= n ? 1 : 0) + (core && hist[6] >= n * 4 && hist[0] >= n ? 1 : 0);
        };
        for (let b = 0; b < size; b++) {
          if (get(a, b) === colour) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score++;
          } else {
            push(run);
            if (!colour) score += count() * 40;
            colour = get(a, b);
            run = 1;
          }
        }
        if (colour) {
          push(run);
          run = 0;
        }
        push(run + size);
        score += count() * 40;
      }
    };
    lines((y, x) => m[y][x]);
    lines((x, y) => m[y][x]);
    let dark = 0;
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        if (m[y][x]) dark++;
        if (x < size - 1 && y < size - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) score += 3;
      }
    const total = size * size;
    score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
    return score;
  };
  let best = 0;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask);
    format(mask);
    const s = penalty();
    if (s < bestScore) {
      best = mask;
      bestScore = s;
    }
    applyMask(mask);
  }
  applyMask(best);
  format(best);
  return m;
}

/** One SVG path for the dark modules, offset by the quiet zone. */
const QUIET = 4;
function modulesPath(m: boolean[][]) {
  let d = "";
  m.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
    }),
  );
  return d;
}

/* ---- Component ---------------------------------------------------------------------------------- */

/** sm 128, md 160 (default), lg 200: the plate's side, quiet zone included. */
export type QrCodeSize = "sm" | "md" | "lg";
/** stacked (default): the text centred under the code. inline: the text beside the code from the sm breakpoint. */
export type QrCodeLayout = "stacked" | "inline";

/** Every word the QrCode prints or announces, from the product's translation files. */
export type QrCodeText = {
  /** The Copy button: "Copy". */
  copy: string;
  /** The Copy button's name for two seconds after a copy, announced: "Copied". */
  copied: string;
  /** The Download button: "Download". */
  download: string;
  /** The code's accessible name, from the label and the value: "QR code for Payment reference PAY-2026-118734". */
  imageLabel: (label: string, value: string) => string;
  /** Shown in place of the code when the value is too long for a QR code. */
  tooLong: string;
};

/** The English words. Pass a Partial<QrCodeText> in text to translate. */
export const defaultQrCodeText: QrCodeText = {
  copy: "Copy",
  copied: "Copied",
  download: "Download",
  imageLabel: (label, value) => `QR code for ${label} ${value}`,
  tooLong: "This reference is too long for a QR code. Enter it by hand.",
};

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the plate and its modules (the
 * same in both themes, so every scanner reads it), and the text beside the code.
 */
const colours = {
  plate: {
    bg: "bg-qr",
    fg: "text-qr",
    border: "border-default",
  },
  text: {
    bg: "bg-surface",
    fg: "text-primary",
  },
};

const plateSizes: Record<QrCodeSize, string> = {
  sm: "size-[calc(var(--rssb-space-64)*2)]",
  md: "size-[calc(var(--rssb-space-64)*2.5)]",
  lg: "size-[calc(var(--rssb-space-40)*5)]",
};

export type QrCodeProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What the code holds: a payment reference, a member number or a verification link. Also the text shown under it, unless displayValue is set. */
  value: string;
  /** What the code is, shown above the value and used in its accessible name: "Payment reference", "RSSB number". */
  label: string;
  /** The text shown and copied, when it differs from the encoded value (a link encoded, the reference shown). Default: value. */
  displayValue?: string;
  /** One short line on how to use the code: "Scan with MoMo or your bank app, or enter the reference." */
  description?: React.ReactNode;
  /** sm 128, md 160 (default), lg 200. */
  size?: QrCodeSize;
  /** stacked (default) or inline (the text beside the code from 640). */
  layout?: QrCodeLayout;
  /** Error correction: M (default). H for a printed card that may get worn. */
  errorCorrection?: QrErrorCorrection;
  /** Shows the Copy button (default true). */
  copyable?: boolean;
  /** The PNG's file name, which turns the Download button on: "rssb-payment-PAY-2026-118734.png". */
  downloadName?: string;
  /** Your own Buttons in place of Copy and Download. */
  actions?: React.ReactNode;
  /** The words the block prints and announces, from the translation files. */
  text?: Partial<QrCodeText>;
};

/** A QR code with its value as text, a Copy button and a Download button. */
export const QrCode = React.forwardRef<HTMLDivElement, QrCodeProps>(function QrCode(
  { value, label, displayValue, description, size = "md", layout = "stacked", errorCorrection = "M", copyable = true, downloadName, actions, text: textProp, className, ...props },
  ref,
) {
  const text = { ...defaultQrCodeText, ...textProp };
  const shown = displayValue ?? value;
  const matrix = React.useMemo(() => encodeQr(value, errorCorrection), [value, errorCorrection]);
  const side = matrix ? matrix.length + QUIET * 2 : 0;
  const path = React.useMemo(() => (matrix ? modulesPath(matrix) : ""), [matrix]);
  const plateRef = React.useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const labelId = React.useId();
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shown);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an insecure page, a refused permission): the value stays selectable.
    }
  };

  /* A PNG at 16 px a module, in the plate's own computed colours (the tokens, resolved). */
  const download = () => {
    const plate = plateRef.current;
    if (!matrix || !plate || !downloadName) return;
    const scale = 16;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = side * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const style = getComputedStyle(plate);
    ctx.fillStyle = style.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = style.color;
    matrix.forEach((row, y) => row.forEach((dark, x) => dark && ctx.fillRect((x + QUIET) * scale, (y + QUIET) * scale, scale, scale)));
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = downloadName;
    a.click();
  };

  const inline = layout === "inline";
  const showActions = actions ?? (copyable || downloadName);

  return (
    <div
      ref={ref}
      {...props}
      data-rssb="qr-code"
      data-size={size}
      data-layout={layout}
      className={cn("flex flex-col items-center gap-16 font-sans", inline && "sm:flex-row sm:items-center sm:gap-24", className)}
    >
      {matrix ? (
        <div
          ref={plateRef}
          data-part="plate"
          className={cn("shrink-0 overflow-hidden rounded-md border border-solid", plateSizes[size], colours.plate.bg, colours.plate.fg, colours.plate.border)}
        >
          <svg role="img" aria-label={text.imageLabel(label, shown)} viewBox={`0 0 ${side} ${side}`} shapeRendering="crispEdges" className="block size-full">
            <path d={path} fill="currentColor" />
          </svg>
        </div>
      ) : (
        <div data-part="too-long" role="note" className={cn("flex max-w-measure-narrow items-center gap-8 rounded-md border border-dashed px-16 py-12 text-caption-regular text-secondary", colours.plate.border)}>
          <Icon name="status-info" size={16} className="shrink-0 text-icon-default" />
          {text.tooLong}
        </div>
      )}
      <div data-part="text" className={cn("flex min-w-0 flex-col items-center gap-4 text-center", inline && "sm:items-start sm:text-start")}>
        <p id={labelId} className="m-0 text-caption-medium text-secondary">
          {label}
        </p>
        <p data-part="value" aria-labelledby={labelId} className={cn("m-0 select-all break-all text-highlight-medium", colours.text.fg)}>
          {shown}
        </p>
        {description ? <p className="m-0 max-w-measure-narrow text-caption-regular text-muted">{description}</p> : null}
        {showActions ? (
          <div data-part="actions" className="mt-8 flex flex-wrap justify-center gap-8">
            {actions ?? (
              <>
                {copyable ? (
                  <Button size="sm" variant="outline" leadingIcon={copied ? "tick-circle" : "copy"} onClick={copy} aria-label={copied ? `${label} ${text.copied.toLowerCase()}` : undefined}>
                    {copied ? text.copied : text.copy}
                  </Button>
                ) : null}
                {downloadName && matrix ? (
                  <Button size="sm" variant="outline" leadingIcon="document-download" onClick={download}>
                    {text.download}
                  </Button>
                ) : null}
              </>
            )}
          </div>
        ) : null}
        <span role="status" className="sr-only">
          {copied ? `${label} ${text.copied.toLowerCase()}` : ""}
        </span>
      </div>
    </div>
  );
});
