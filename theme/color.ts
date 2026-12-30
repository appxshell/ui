// Colors as the theme checks need them: read a CSS color (hex, rgb(), oklch(), color-mix(),
// transparent), composite it over a background, and measure WCAG contrast. Pure, with no NSH import,
// so the gate and the import checks run it outside an app.

/** A color in linear-light sRGB, 0..1, with alpha 0..1. */
export type Rgba = { r: number; g: number; b: number; a: number };

/** An OKLCH color: lightness 0..1, chroma, hue in degrees, alpha 0..1. */
export type Oklch = { l: number; c: number; h: number; a: number };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function srgbToLinear(v: number): number {
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(v: number): number {
  return v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
}

/** OKLab of a linear sRGB color. */
function linearToOklab(c: Rgba): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b);
  const m = Math.cbrt(0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b);
  const s = Math.cbrt(0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToLinear(L: number, A: number, B: number, a: number): Rgba {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    a,
  };
}

/** A linear sRGB color as OKLCH. */
export function toOklch(c: Rgba): Oklch {
  const [L, A, B] = linearToOklab(c);
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h, a: c.a };
}

/** An OKLCH color as linear sRGB, clipped into the sRGB gamut. */
export function fromOklch(c: Oklch): Rgba {
  const rad = (c.h * Math.PI) / 180;
  const out = oklabToLinear(c.l, c.c * Math.cos(rad), c.c * Math.sin(rad), c.a);
  return { r: clamp01(out.r), g: clamp01(out.g), b: clamp01(out.b), a: clamp01(out.a) };
}

/** An OKLCH color written as a CSS value, as built-in themes write them. */
export function formatOklch(c: Oklch): string {
  const n = (v: number, d: number) => Number(v.toFixed(d)).toString();
  const alpha = c.a < 1 ? ` / ${n(c.a, 3)}` : "";
  return `oklch(${n(c.l, 4)} ${n(c.c, 4)} ${n(c.h, 3)}${alpha})`;
}

function parseNumber(token: string, percentOf = 1): number | null {
  const t = token.trim();
  if (/^-?\d*\.?\d+%$/.test(t)) return (Number.parseFloat(t) / 100) * percentOf;
  if (/^-?\d*\.?\d+(deg)?$/.test(t)) return Number.parseFloat(t);
  if (t === "none") return 0;
  return null;
}

/** The parts of a CSS value or a function's argument list, split on commas, spaces or slashes outside parentheses. */
export function splitArgs(body: string, sep: "," | " " | "/"): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of body) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (depth === 0 && (sep === " " ? /\s/.test(ch) : ch === sep)) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** The name and argument body of a CSS function, or null when `value` is not one. */
export function cssFunction(value: string): { name: string; body: string } | null {
  const m = /^([a-z-]+)\((.*)\)$/is.exec(value.trim());
  return m ? { name: m[1]!.toLowerCase(), body: m[2]! } : null;
}

function evalCalcExpr(expr: string, env: Record<string, number>): number | null {
  const tokens: string[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i]!;
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if ("+-*/(),".includes(ch)) {
      tokens.push(ch);
      i++;
      continue;
    }
    const num = /^\d*\.?\d+(?:%|deg)?/.exec(expr.slice(i));
    if (num && num[0].length > 0) {
      tokens.push(num[0]);
      i += num[0].length;
      continue;
    }
    const id = /^[a-zA-Z_]+/.exec(expr.slice(i));
    if (id) {
      tokens.push(id[0].toLowerCase());
      i += id[0].length;
      continue;
    }
    return null;
  }
  let pos = 0;
  const peek = () => tokens[pos];
  const parseExpr = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;
    while (peek() === "+" || peek() === "-") {
      const op = tokens[pos++]!;
      const right = parseTerm();
      if (right === null) return null;
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };
  const parseTerm = (): number | null => {
    let left = parseUnary();
    if (left === null) return null;
    while (peek() === "*" || peek() === "/") {
      const op = tokens[pos++]!;
      const right = parseUnary();
      if (right === null) return null;
      if (op === "/" && right === 0) return null;
      left = op === "*" ? left * right : left / right;
    }
    return left;
  };
  const parseUnary = (): number | null => {
    if (peek() === "+") {
      pos++;
      return parseUnary();
    }
    if (peek() === "-") {
      pos++;
      const v = parseUnary();
      return v === null ? null : -v;
    }
    return parsePrimary();
  };
  const parsePrimary = (): number | null => {
    const tok = peek();
    if (!tok) return null;
    if (tok === "(") {
      pos++;
      const v = parseExpr();
      if (v === null || peek() !== ")") return null;
      pos++;
      return v;
    }
    if (tok === "calc") {
      pos++;
      if (peek() !== "(") return null;
      pos++;
      const v = parseExpr();
      if (v === null || peek() !== ")") return null;
      pos++;
      return v;
    }
    if (tok === "min") {
      pos++;
      if (peek() !== "(") return null;
      let least = Number.POSITIVE_INFINITY;
      do {
        pos++;
        const v = parseExpr();
        if (v === null) return null;
        least = Math.min(least, v);
      } while (peek() === ",");
      if (peek() !== ")") return null;
      pos++;
      return least;
    }
    pos++;
    if (tok in env) return env[tok]!;
    return parseNumber(tok, 1);
  };
  const res = parseExpr();
  return pos === tokens.length && res !== null && Number.isFinite(res) ? res : null;
}

function parseChannelValue(raw: string, env: Record<string, number>, percentOf: number): number | null {
  const t = raw.trim();
  const lc = t.toLowerCase();
  if (lc in env) return env[lc]!;
  if (lc === "none") return 0;
  if (/^(?:calc|min)\(/i.test(t)) return evalCalcExpr(t, env);
  return parseNumber(t, percentOf);
}

/**
 * Reads a CSS color. `lookup` answers `var(--name)` and `{name}` with the named token's color, or null when the name
 * has none. Supports CSS Relative Color Syntax `oklch(from {token} L calc(c * k) calc(h + d))`, with `min()`.
 */
export function parseColor(value: string, lookup: (name: string) => Rgba | null = () => null): Rgba | null {
  const v = value.trim();
  if (v === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  if (v === "white") return { r: 1, g: 1, b: 1, a: 1 };
  if (v === "black") return { r: 0, g: 0, b: 0, a: 1 };
  const brace = /^\{([a-z0-9-]+)\}$/i.exec(v);
  if (brace) return lookup(brace[1]!);
  const hex = /^#([0-9a-f]{3,8})$/i.exec(v);
  if (hex) {
    let h = hex[1]!;
    if (h.length === 3 || h.length === 4) h = h.replaceAll(/./g, "$&$&");
    if (h.length !== 6 && h.length !== 8) return null;
    const byte = (i: number) => Number.parseInt(h.slice(i, i + 2), 16) / 255;
    return {
      r: srgbToLinear(byte(0)),
      g: srgbToLinear(byte(2)),
      b: srgbToLinear(byte(4)),
      a: h.length === 8 ? byte(6) : 1,
    };
  }
  const fn = cssFunction(v);
  if (!fn) return null;
  if (fn.name === "var") {
    const [name, fallback] = splitArgs(fn.body, ",");
    const found = name ? lookup(name.replace(/^--/, "")) : null;
    return found ?? (fallback ? parseColor(fallback, lookup) : null);
  }
  if (fn.name === "oklch") {
    const [main, alpha] = splitArgs(fn.body, "/");
    const parts = splitArgs(main ?? "", " ");
    if (parts[0]?.toLowerCase() === "from" && parts.length === 5) {
      const origin = parseColor(parts[1]!, lookup);
      if (!origin) return null;
      const base = toOklch(origin);
      const env = { l: base.l, c: base.c, h: base.h, alpha: base.a };
      const l = parseChannelValue(parts[2]!, env, 1);
      const c = parseChannelValue(parts[3]!, env, 0.4);
      const h = parseChannelValue(parts[4]!, env, 360);
      const a = alpha === undefined ? base.a : parseChannelValue(alpha, env, 1);
      if (l === null || c === null || h === null || a === null) return null;
      const normH = ((h % 360) + 360) % 360;
      return fromOklch({ l: clamp01(l), c: Math.max(0, c), h: normH, a: clamp01(a) });
    }
    if (parts.length !== 3) return null;
    const l = parseNumber(parts[0]!, 1);
    const c = parseNumber(parts[1]!, 0.4);
    const h = parseNumber(parts[2]!);
    const a = alpha === undefined ? 1 : parseNumber(alpha, 1);
    if (l === null || c === null || h === null || a === null) return null;
    return fromOklch({ l, c, h, a });
  }
  if (fn.name === "rgb" || fn.name === "rgba") {
    const [main, slashAlpha] = fn.body.split("/");
    const parts = splitArgs(main ?? "", main?.includes(",") ? "," : " ");
    if (parts.length < 3) return null;
    const ch = parts.slice(0, 3).map((p) => parseNumber(p, 255));
    const alphaToken = slashAlpha ?? parts[3];
    const a = alphaToken === undefined ? 1 : parseNumber(alphaToken, 1);
    if (ch.some((x) => x === null) || a === null) return null;
    const [r, g, b] = ch as number[];
    return { r: srgbToLinear(r! / 255), g: srgbToLinear(g! / 255), b: srgbToLinear(b! / 255), a };
  }
  if (fn.name === "color-mix") {
    const args = splitArgs(fn.body, ",");
    if (args.length !== 3 || !/^in\s+(oklch|oklab|srgb)$/i.test(args[0]!)) return null;
    const space = args[0]!.split(/\s+/)[1]!.toLowerCase();
    const side = (arg: string) => {
      const parts = splitArgs(arg, " ");
      const pct = parts.length > 1 && parts.at(-1)!.endsWith("%") ? parseNumber(parts.pop()!, 1) : null;
      return { color: parseColor(parts.join(" "), lookup), pct };
    };
    const a = side(args[1]!);
    const b = side(args[2]!);
    if (!a.color || !b.color) return null;
    const pa = a.pct ?? (b.pct === null ? 0.5 : 1 - b.pct);
    return mix(a.color, b.color, pa, space as "oklch" | "oklab" | "srgb");
  }
  return null;
}

/** `a` and `b` mixed with `a` at `weight` (0..1), interpolated in `space` with premultiplied alpha. */
export function mix(a: Rgba, b: Rgba, weight: number, space: "oklch" | "oklab" | "srgb"): Rgba {
  const alpha = a.a * weight + b.a * (1 - weight);
  if (alpha === 0) return { r: 0, g: 0, b: 0, a: 0 };
  const wa = (a.a * weight) / alpha;
  const wb = 1 - wa;
  if (space === "srgb") {
    const lerp = (x: number, y: number) => srgbToLinear(linearToSrgb(x) * wa + linearToSrgb(y) * wb);
    return { r: lerp(a.r, b.r), g: lerp(a.g, b.g), b: lerp(a.b, b.b), a: alpha };
  }
  const la = linearToOklab(a);
  const lb = linearToOklab(b);
  if (space === "oklab" || a.a === 0 || b.a === 0) {
    // A transparent side carries no hue: mix its lab coordinates as the other's, as CSS does.
    const pa = a.a === 0 ? lb : la;
    const pb = b.a === 0 ? la : lb;
    const out = oklabToLinear(pa[0] * wa + pb[0] * wb, pa[1] * wa + pb[1] * wb, pa[2] * wa + pb[2] * wb, alpha);
    return { r: clamp01(out.r), g: clamp01(out.g), b: clamp01(out.b), a: alpha };
  }
  const ca = toOklch(a);
  const cb = toOklch(b);
  let dh = cb.h - ca.h;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  return fromOklch({ l: ca.l * wa + cb.l * wb, c: ca.c * wa + cb.c * wb, h: ca.h + dh * wb, a: alpha });
}

/** `top` over `bottom` as the renderer lays one color on another, in sRGB; as see-through as `bottom` is. */
export function flatten(top: Rgba, bottom: Rgba): Rgba {
  return mix({ ...top, a: 1 }, bottom, top.a, "srgb");
}

/** `top` drawn over `bottom`, which lets as much through as the two do together. */
export function stack(top: Rgba, bottom: Rgba): Rgba {
  const below = bottom.a * (1 - top.a);
  const a = top.a + below;
  if (a === 0) return bottom;
  const blend = (t: number, b: number) => (t * top.a + b * below) / a;
  return { r: blend(top.r, bottom.r), g: blend(top.g, bottom.g), b: blend(top.b, bottom.b), a };
}

/** `top` drawn over `bottom` on white, as an opaque color. */
export function over(top: Rgba, bottom: Rgba): Rgba {
  return stack(top, stack(bottom, { r: 1, g: 1, b: 1, a: 1 }));
}

/** WCAG relative luminance of an opaque color. */
export function luminance(c: Rgba): number {
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

/** WCAG contrast ratio of `fg` drawn on `bg`; translucent colors are composited first. */
export function contrast(fg: Rgba, bg: Rgba): number {
  const back = bg.a < 1 ? over(bg, { r: 1, g: 1, b: 1, a: 1 }) : bg;
  const front = fg.a < 1 ? over(fg, back) : fg;
  const [hi, lo] = [luminance(front), luminance(back)].toSorted((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** The color moved along OKLCH lightness, away from `bg`, until it reaches `target` contrast on it. */
export function lightnessToContrast(c: Rgba, bg: Rgba, target: number): Rgba {
  if (contrast(c, bg) >= target) return c;
  const lch = toOklch(c);
  const darker = luminance(bg) > 0.18;
  for (let step = 1; step <= 100; step++) {
    const l = clamp01(lch.l + (darker ? -step : step) * 0.01);
    const next = fromOklch({ ...lch, l });
    if (contrast(next, bg) >= target) return next;
  }
  return darker ? { r: 0, g: 0, b: 0, a: c.a } : { r: 1, g: 1, b: 1, a: c.a };
}
