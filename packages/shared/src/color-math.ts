import type { ColorCharacter, HarmonySwatch, Hsl, HueFamily, Rgb } from "./types.js";

const HEX_6_RE = /^#[0-9A-F]{6}$/;
const HEX_3_RE = /^#[0-9A-F]{3}$/;

export function isValidHex(input: string): boolean {
  const cleaned = input.trim().toUpperCase();
  const withHash = cleaned.startsWith("#") ? cleaned : `#${cleaned}`;
  return HEX_6_RE.test(withHash) || HEX_3_RE.test(withHash);
}

export function normalizeHex(input: string): string {
  const cleaned = input.trim().toUpperCase();
  const withHash = cleaned.startsWith("#") ? cleaned : `#${cleaned}`;
  if (HEX_6_RE.test(withHash)) {
    return withHash;
  }
  if (HEX_3_RE.test(withHash)) {
    const r = withHash[1] ?? "0";
    const g = withHash[2] ?? "0";
    const b = withHash[3] ?? "0";
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  throw new Error(`Invalid hex color: "${input}"`);
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function clampUnit(n: number): number {
  return Math.max(0, Math.min(1, n));
}

export function hexToRgb(hex: string): Rgb {
  const norm = normalizeHex(hex);
  const r = Number.parseInt(norm.slice(1, 3), 16);
  const g = Number.parseInt(norm.slice(3, 5), 16);
  const b = Number.parseInt(norm.slice(5, 7), 16);
  return { r, g, b };
}

export function rgbToHex(rgb: Rgb): string {
  const toHex = (value: number) => clampByte(value).toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToColorRef(rgb: Rgb, brightnessPct = 100): number {
  const scale = Math.max(0, Math.min(100, brightnessPct)) / 100;
  const r = clampByte(rgb.r * scale);
  const g = clampByte(rgb.g * scale);
  const b = clampByte(rgb.b * scale);
  return (b << 16) | (g << 8) | r;
}

export function rgbToHsl(rgb: Rgb): Hsl {
  const r = clampByte(rgb.r) / 255;
  const g = clampByte(rgb.g) / 255;
  const b = clampByte(rgb.b) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === r) {
      h = ((g - b) / delta) % 6;
    } else if (max === g) {
      h = (b - r) / delta + 2;
    } else {
      h = (r - g) / delta + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(hsl: Hsl): Rgb {
  const h = ((hsl.h % 360) + 360) % 360;
  const s = clampUnit(hsl.s / 100);
  const l = clampUnit(hsl.l / 100);

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let rPrime = 0;
  let gPrime = 0;
  let bPrime = 0;

  if (h < 60) {
    rPrime = c;
    gPrime = x;
  } else if (h < 120) {
    rPrime = x;
    gPrime = c;
  } else if (h < 180) {
    gPrime = c;
    bPrime = x;
  } else if (h < 240) {
    gPrime = x;
    bPrime = c;
  } else if (h < 300) {
    rPrime = x;
    bPrime = c;
  } else {
    rPrime = c;
    bPrime = x;
  }

  return {
    r: clampByte((rPrime + m) * 255),
    g: clampByte((gPrime + m) * 255),
    b: clampByte((bPrime + m) * 255),
  };
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

export function getContrastText(hex: string): "#111318" | "#FFFFFF" {
  const lum = relativeLuminance(hex);
  return lum > 0.36 ? "#111318" : "#FFFFFF";
}

export function getHueFamily(hex: string): HueFamily {
  const { h, s, l } = rgbToHsl(hexToRgb(hex));
  if (s < 12 || l < 8 || l > 94) {
    return "neutral";
  }
  if (h < 15 || h >= 345) return "red";
  if (h < 42) return "orange";
  if (h < 68) return "yellow";
  if (h < 155) return "green";
  if (h < 195) return "teal";
  if (h < 255) return "blue";
  if (h < 295) return "purple";
  return "pink";
}

export function getColorCharacter(hex: string): ColorCharacter {
  const { h, s, l } = rgbToHsl(hexToRgb(hex));
  const familyKey = getHueFamily(hex);
  const family = familyKey.charAt(0).toUpperCase() + familyKey.slice(1);

  let temperature: "Warm" | "Cool" | "Neutral" = "Neutral";
  if (s >= 10) {
    if (h < 70 || h >= 315) {
      temperature = "Warm";
    } else if (h >= 150 && h < 285) {
      temperature = "Cool";
    }
  }

  let lightnessWord = "mid-tone";
  if (l < 22) lightnessWord = "deep";
  else if (l < 38) lightnessWord = "dark";
  else if (l > 82) lightnessWord = "pale";
  else if (l > 66) lightnessWord = "light";

  let chromaWord = "balanced";
  if (s < 12) chromaWord = "achromatic";
  else if (s < 32) chromaWord = "muted";
  else if (s > 72) chromaWord = "vivid";

  const tone =
    familyKey === "neutral" ? `${lightnessWord} neutral` : `${lightnessWord}, ${chromaWord}`;

  const tempText =
    temperature === "Neutral"
      ? "thermally neutral"
      : temperature === "Warm"
        ? "warm-leaning"
        : "cool-leaning";

  const summary =
    familyKey === "neutral"
      ? `A ${lightnessWord} neutral tone with minimal chroma (${s}% saturation, ${l}% lightness) that keeps keycap backlighting calm and unobtrusive.`
      : `A ${tone} ${familyKey} (${h}° hue, ${s}% saturation, ${l}% lightness) with a ${tempText} character suited for solid ambient backlighting.`;

  return {
    family,
    temperature,
    tone: tone.charAt(0).toUpperCase() + tone.slice(1),
    summary,
  };
}

export function getHarmonies(hex: string): HarmonySwatch[] {
  const hsl = rgbToHsl(hexToRgb(hex));
  const makeHex = (h: number, s: number, l: number) =>
    rgbToHex(hslToRgb({ h, s, l: Math.max(8, Math.min(92, l)) }));

  return [
    { label: "Tint", hex: makeHex(hsl.h, Math.max(8, hsl.s - 8), Math.min(92, hsl.l + 18)) },
    { label: "Shade", hex: makeHex(hsl.h, Math.min(100, hsl.s + 6), Math.max(10, hsl.l - 18)) },
    { label: "Analogous −", hex: makeHex(hsl.h - 28, hsl.s, hsl.l) },
    { label: "Analogous +", hex: makeHex(hsl.h + 28, hsl.s, hsl.l) },
    { label: "Complement", hex: makeHex(hsl.h + 180, hsl.s, hsl.l) },
  ];
}

export function findNearestColor<T extends { hex: string }>(
  hex: string,
  list: readonly T[],
): T | null {
  if (list.length === 0) return null;
  const target = hexToRgb(hex);
  let best: T | null = null;
  let bestDist = Number.POSITIVE_INFINITY;

  for (const item of list) {
    const candidate = hexToRgb(item.hex);
    // Weighted Euclidean distance in sRGB (redmean approximation)
    const rMean = (target.r + candidate.r) / 2;
    const dr = target.r - candidate.r;
    const dg = target.g - candidate.g;
    const db = target.b - candidate.b;
    const dist = (2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = item;
    }
  }

  return best;
}
