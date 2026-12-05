import React, { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, Easing, interpolate, staticFile } from "remotion";

export const W = 1080;
export const H = 1920;
export const FPS = 60;

// Meowcal Sub's Obsidian Ceramic tokens (src/styles/tokens.css) and its mark
// (docs/assets/mark.svg). Yellow is the cover sticker colour of earlier films;
// star gold is GitHub's.
export const C = {
  bg: "#07090f",
  ink: "#05070b",
  menu: "#0e1118",
  text1: "#f5f7ff",
  text2: "#c0c9dc",
  text3: "#8d9ab4",
  accent: "#e8eef7",
  line: "rgba(255, 255, 255, 0.09)",
  lineControl: "rgba(255, 255, 255, 0.36)",
  ivory: "#f6f5fa",
  lavender: "#b6a7df",
  markInk: "#20212a",
  yellow: "#ffd84a",
  star: "#e3b341",
  merged: "#a371f7",
  open: "#3fb950",
  gh: "#0d1117",
  ghLine: "#30363d",
  ghText: "#e6edf3",
  ghMuted: "#9198a1",
  plate: "rgb(11 11 11 / 0.784)",
};

export const SANS = '"Inter", "Noto Sans SC", sans-serif';
export const CJK = '"Noto Sans SC", "Inter", sans-serif';
export const MONO = '"JetBrains Mono", "Noto Sans SC", monospace';
// The overlay's own stack (src/styles/overlay.css, tokens.css).
export const UI = '"Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif';

const FACES: [string, string, string][] = [
  ["Inter", "fonts/Inter.ttf", "100 900"],
  ["Noto Sans SC", "fonts/NotoSansSC.ttf", "100 900"],
  ["JetBrains Mono", "fonts/JetBrainsMono.ttf", "100 800"],
];

/** Children render once the faces are loaded, so text can be measured. */
export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all(FACES.map(([family, file, weight]) => new FontFace(family, `url(${staticFile(file)})`, { weight }).load()))
      .then((faces) => {
        faces.forEach((face) => (document.fonts as unknown as { add(f: FontFace): void }).add(face));
        return document.fonts.load(`13px ${UI}`);
      })
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle]);
  return ready ? <>{children}</> : null;
};

let ctx: CanvasRenderingContext2D | null = null;
/** Rendered width of `text` in px. Call only under FontGate. */
export const measure = (text: string, size: number, weight: number, family = SANS) => {
  ctx ??= document.createElement("canvas").getContext("2d")!;
  ctx.font = `${weight} ${size}px ${family}`;
  return ctx.measureText(text).width;
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const glide = (t: number, keys: number[], values: number[]) =>
  interpolate(t, keys, values, { ...clamp, easing: Easing.bezier(0.65, 0, 0.25, 1) });
export const reveal = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
export const fade = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** Moves a → b on a beat: small wind-up, ~6 % overshoot, rest. */
export const settle = (t: number, at: number, a: number, b: number, length = 0.6) =>
  glide(t, [at - 0.08, at, at + length * 0.55, at + length], [a, a - (b - a) * 0.04, b + (b - a) * 0.06, b]);
/** One-shot impulse 0 → 1 → 0 that peaks just after `at`. */
export const bump = (t: number, at: number, length = 0.4) => {
  const u = (t - at) / length;
  return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * Math.sqrt(u)) * (1 - u);
};

/** The island's own spring (src/scripts/island-motion.ts: stiffness 380, damping 27), as position 0 → 1. */
export const islandSpring = (seconds: number) => {
  if (seconds <= 0) return 0;
  const k = 380;
  const c = 27;
  const w0 = Math.sqrt(k);
  const zeta = c / (2 * w0);
  const wd = w0 * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w0 * seconds) * (Math.cos(wd * seconds) + ((zeta * w0) / wd) * Math.sin(wd * seconds));
};

export type Rect = { x: number; y: number; w: number; h: number; r: number };
export const mixRect = (a: Rect, b: Rect, u: number): Rect => ({
  x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w: lerp(a.w, b.w, u), h: lerp(a.h, b.h, u), r: lerp(a.r, b.r, u),
});
export const box = (r: Rect): React.CSSProperties => ({
  position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r,
});
/** Window during which a scene is mounted: [from, to] with fades of `edge` seconds. */
export const within = (t: number, from: number, to: number) => t >= from && t < to;
