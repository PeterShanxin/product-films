import React, { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, Easing, interpolate, staticFile } from "remotion";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Meowcal Sub's Obsidian Ceramic tokens and mark colours (same as feedback-story).
export const C = {
  bg: "#07090f",
  ink: "#05070b",
  text1: "#f5f7ff",
  text2: "#c0c9dc",
  text3: "#8d9ab4",
  accent: "#e8eef7",
  lavender: "#b6a7df",
  markInk: "#20212a",
  ivory: "#f6f5fa",
  yellow: "#ffd84a",
  plate: "rgb(11 11 11 / 0.784)",
  // A neutral desktop messenger (not any real brand).
  chat: "#1b1f27",
  chatHead: "#232833",
  bubbleIn: "#2c3240",
  bubbleOut: "#3d6df2",
  green: "#2fbf71",
  red: "#ef4b4b",
};

export const CJK = '"Noto Sans SC", "Inter", sans-serif';
// The overlay's own stack, plus Malgun Gothic so Hangul renders as on Windows.
export const UI = '"Segoe UI Variable Text", "Segoe UI", "Malgun Gothic", "Microsoft YaHei UI", sans-serif';
export const KO = '"Malgun Gothic", "Segoe UI", sans-serif';

const FACES: [string, string, string][] = [
  ["Inter", "fonts/Inter.ttf", "100 900"],
  ["Noto Sans SC", "fonts/NotoSansSC.ttf", "100 900"],
];

export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all(FACES.map(([family, file, weight]) => new FontFace(family, `url(${staticFile(file)})`, { weight }).load()))
      .then((faces) => {
        faces.forEach((face) => (document.fonts as unknown as { add(f: FontFace): void }).add(face));
        return Promise.all([document.fonts.load(`16px ${UI}`), document.fonts.load(`16px ${KO}`)]);
      })
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle]);
  return ready ? <>{children}</> : null;
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const glide = (t: number, keys: number[], values: number[]) =>
  interpolate(t, keys, values, { ...clamp, easing: Easing.bezier(0.65, 0, 0.25, 1) });
export const reveal = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
export const fade = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const bump = (t: number, at: number, length = 0.4) => {
  const u = (t - at) / length;
  return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * Math.sqrt(u)) * (1 - u);
};
