/** Deterministic furnace palette + pattern from token symbol */

const WARM_HUES = [8, 14, 22, 28, 35, 42, 18, 25];

export function hashSymbol(symbol: string): number {
  let h = 0;
  const s = symbol.replace(/^\$/, "").toUpperCase();
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function furnaceHue(symbol: string): number {
  return WARM_HUES[hashSymbol(symbol) % WARM_HUES.length];
}

export function furnaceGradient(symbol: string): string {
  const h = furnaceHue(symbol);
  return `linear-gradient(145deg,
    hsl(${h} 90% 58%) 0%,
    hsl(${h + 12} 80% 38%) 42%,
    hsl(${h - 4} 55% 14%) 100%)`;
}

export function furnaceGradientFromHue(hue: number): string {
  const h = WARM_HUES[hue % WARM_HUES.length];
  return furnaceGradientFromRawHue(h);
}

function furnaceGradientFromRawHue(h: number): string {
  return `linear-gradient(145deg,
    hsl(${h} 90% 58%) 0%,
    hsl(${h + 12} 80% 38%) 42%,
    hsl(${h - 4} 55% 14%) 100%)`;
}

export function demoGradient(hue: number): string {
  return furnaceGradientFromHue(hue);
}

type PatternKind = "embers" | "forge" | "grid" | "sparks";

export function tokenPattern(symbol: string): PatternKind {
  const kinds: PatternKind[] = ["embers", "forge", "grid", "sparks"];
  return kinds[hashSymbol(symbol) % kinds.length];
}

export function heatLevel(progress: number): "cold" | "warm" | "hot" | "white-hot" {
  if (progress >= 100) return "white-hot";
  if (progress >= 70) return "hot";
  if (progress >= 35) return "warm";
  return "cold";
}

export function heatGradient(progress: number): string {
  const level = heatLevel(progress);
  switch (level) {
    case "white-hot":
      return "linear-gradient(180deg, #fef3c7 0%, #fbbf24 35%, #f97316 70%, #dc2626 100%)";
    case "hot":
      return "linear-gradient(180deg, #fde68a 0%, #f97316 55%, #ea580c 100%)";
    case "warm":
      return "linear-gradient(180deg, #fbbf24 0%, #f97316 100%)";
    default:
      return "linear-gradient(180deg, #78716c 0%, #f97316 100%)";
  }
}

export function ringGradient(progress: number): [string, string] {
  const level = heatLevel(progress);
  switch (level) {
    case "white-hot":
      return ["#fef9c3", "#f97316"];
    case "hot":
      return ["#fde68a", "#ea580c"];
    case "warm":
      return ["#fbbf24", "#f97316"];
    default:
      return ["#a8a29e", "#f97316"];
  }
}

/** Visual heat for launch preset tiles — derived from economics, not static art */
export function presetVisualProgress(presetId: string): number {
  switch (presetId) {
    case "deflationary":
      return 92;
    case "meme":
      return 78;
    case "community":
      return 64;
    case "standard":
      return 52;
    case "gaming":
      return 44;
    case "nft":
      return 36;
    default:
      return 50;
  }
}
