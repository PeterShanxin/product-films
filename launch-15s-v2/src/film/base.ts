import timeline from "../timeline.json";

// One clock for picture and sound: audio/synth.py reads the same JSON.
export const T = timeline;

// Colours from Meowcal Sub v0.15.0: src/styles/tokens.css (dark theme),
// overlay.css, overlay-island.css and docs/assets/logo.svg.
export const C = {
  bg: "#07090f",
  text1: "#f3f5fa",
  text2: "#b3bccd",
  text3: "#8590a6",
  accent: "#e8eef7",
  menu: "#0e1118",
  line: "rgba(255, 255, 255, 0.08)",
  lineControl: "rgba(255, 255, 255, 0.36)",
  island: "#05070b",
  islandRing: "rgba(255, 255, 255, 0.11)",
  plateDark: "rgba(11, 11, 11, 0.78)",
  plateLight: "rgba(245, 247, 250, 0.78)",
  plateLightInk: "#101820",
  ivory: "#f6f5fa",
  cardInk: "#20212a",
  lavenderA: "#d2c8f5",
  lavenderB: "#a393d0",
  tileA: "#292a35",
  tileB: "#15161d",
} as const;

export const ICE = "232, 238, 247";

export const FONT_DISPLAY = '"Segoe UI Variable Display", "Segoe UI", sans-serif';
export const FONT_TEXT = '"Segoe UI Variable Text", "Segoe UI", sans-serif';

// Labels as the app's language picker shows them (src/ui/languages.ts).
export const LANGUAGE_LABEL: Record<string, string> = {
  "zh-CN": "Chinese (Simplified)",
  "zh-TW": "Chinese (Traditional)",
  "ja-JP": "Japanese",
  "ko-KR": "Korean",
  "en-US": "English (US)",
  "es-ES": "Spanish",
  "fr-FR": "French",
  "de-DE": "German",
};

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Layout {
  W: number;
  H: number;
  // One design pixel at 1080p.
  u: number;
  // One CSS pixel of the app: the film shows the overlay at 250 %.
  k: number;
  portrait: boolean;
  box: Rect;
  plate: Rect;
  sourceSize: number;
  plateTextSize: number;
  pairCenter: { x: number; y: number };
  pairZoom: number;
}

// The overlay's own geometry (overlay.css, overlay-geometry.js), scaled by k:
// the plate is as wide as the capture frame and sits 10 px under it; its
// height is the 8 + 10 px padding plus one line at 1.4.
export function layout(W: number, H: number): Layout {
  const portrait = H > W;
  const u = Math.min(W, H) / 1080;
  const k = 2.5 * u;
  const boxW = Math.min(1180 * u, W * 0.9);
  const box = { x: (W - boxW) / 2, y: portrait ? H * 0.6 : H * 0.626, w: boxW, h: 116 * u };
  const textSize = 20 * k;
  const plate = { x: box.x, y: box.y + box.h + 10 * k, w: boxW, h: 18 * k + textSize * 1.4 };
  return {
    W,
    H,
    u,
    k,
    portrait,
    box,
    plate,
    sourceSize: 62 * u,
    plateTextSize: textSize,
    pairCenter: { x: W / 2, y: (box.y + plate.y + plate.h) / 2 - 40 * u },
    pairZoom: portrait ? 0.98 : 1.22,
  };
}

export function mixRect(a: Rect, b: Rect, t: number): Rect {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t };
}

// The app icon's parts in its 128-unit viewBox (docs/assets/logo.svg).
export const ICON = {
  tile: { x: 4, y: 4, w: 120, h: 120, r: 28 },
  back: { x: 42, y: 46, w: 64, h: 48, r: 11 },
  front: { x: 22, y: 30, w: 72, h: 50, r: 11, stroke: 5 },
  bar1: { x: 36, y: 45, w: 43, h: 5 },
  bar2: { x: 36, y: 58, w: 28, h: 5 },
} as const;

export function iconPart(icon: Rect, part: { x: number; y: number; w: number; h: number }): Rect {
  const s = icon.w / 128;
  return { x: icon.x + part.x * s, y: icon.y + part.y * s, w: part.w * s, h: part.h * s };
}
