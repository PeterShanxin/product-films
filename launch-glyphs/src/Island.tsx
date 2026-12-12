import React from "react";
import { ease, mix, sp, tween } from "../../launch-15s/src/film/motion";
import { measure } from "../../launch-15s/src/film/text";
import { fontFor } from "../../launch-15s/src/film/theme";
import { C, FONT_TEXT, type Layout } from "../../launch-15s-v2/src/film/base";
import { LANG, LANGUAGE_NAME } from "./locale";
import { F } from "./clock";
import { SCENES } from "./particles";

// The Translation Island's "started" face (translation-island.ts,
// overlay-island.css): the language pair, Subtitle style and Exit translation,
// in a capsule anchored above the capture frame's right end. CSS pixels below
// are the app's; L.k scales them to the film.
const PAD_L = 14;
const PAD = 7;
const GAP = 6;
const ARROW = 14;
const BTN = 32;
const HEIGHT = 46;

interface Pair {
  start: number;
  source: string;
  target: string;
}

// The pair follows the scene: it changes on each cut of the relay.
const PAIRS: readonly Pair[] = SCENES.map((scene, i) => ({
  start: i === 0 ? F.confirm + 3 : F.relay[i - 1],
  source: LANGUAGE_NAME[scene.source],
  target: LANGUAGE_NAME[scene.target],
}));

function font(L: Layout): string {
  return `400 ${13 * L.k}px ${fontFor(LANG, FONT_TEXT)}`;
}

function widthOf(pair: Pair, L: Layout): number {
  const text = (measure(pair.source, font(L)) + measure(pair.target, font(L))) / L.k;
  return (PAD_L + text + GAP + ARROW + GAP + GAP + BTN + GAP + 1 + GAP + BTN + PAD) * L.k;
}

const Arrow: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.text3} strokeWidth="2">
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

const Gear: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const Exit: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m16 17 5-5-5-5M21 12H9M9 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
  </svg>
);

const Labels: React.FC<{ pair: Pair; L: Layout; opacity: number; dy: number }> = ({ pair, L, opacity, dy }) => (
  <div
    style={{
      position: "absolute",
      left: PAD_L * L.k,
      top: 0,
      bottom: 0,
      display: "flex",
      alignItems: "center",
      gap: GAP * L.k,
      opacity,
      transform: `translateY(${dy}px)`,
      whiteSpace: "nowrap",
    }}
  >
    <span>{pair.source}</span>
    <Arrow size={ARROW * L.k} />
    <span>{pair.target}</span>
  </div>
);

export const Island: React.FC<{ f: number; L: Layout }> = ({ f, L }) => {
  const appear = F.confirm + 3;
  if (f < appear || f > F.pullback + 14) return null;
  const { k, box } = L;
  const index = PAIRS.reduce((acc, p, i) => (f >= p.start ? i : acc), 0);
  const current = PAIRS[index];
  const previous = index > 0 ? PAIRS[index - 1] : null;
  const morph = previous ? sp(f, current.start, { damping: 21, stiffness: 300 }) : 1;
  const width = previous ? mix(widthOf(previous, L), widthOf(current, L), morph) : widthOf(current, L);
  const swap = previous ? tween(f, [current.start, current.start + 5], [0, 1], ease.outSoft) : 1;
  // The island's own spring (island-motion.ts: stiffness 380, damping 27).
  const enter = sp(f, appear, { damping: 27, stiffness: 380, mass: 1 });
  const exit = tween(f, [F.pullback, F.pullback + 10], [0, 1], ease.in);
  const height = HEIGHT * k;
  const tool: React.CSSProperties = {
    width: BTN * k,
    height: BTN * k,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flex: "none",
  };

  return (
    <div
      style={{
        position: "absolute",
        left: box.x + box.w - 22 * k - width,
        top: box.y - 10 * k - height,
        width,
        height,
        borderRadius: 20 * k,
        background: C.island,
        boxShadow: `0 0 0 ${k}px ${C.islandRing}, 0 ${10 * k}px ${28 * k}px ${-8 * k}px rgba(0,0,0,0.7)`,
        color: C.text1,
        font: font(L),
        overflow: "hidden",
        opacity: Math.min(1, enter * 2) * (1 - exit),
        transformOrigin: "100% 100%",
        transform: `scale(${mix(0.55, 1, enter) - 0.12 * exit})`,
      }}
    >
      {previous && swap < 1 ? <Labels pair={previous} L={L} opacity={1 - swap} dy={-swap * 12 * k * 0.5} /> : null}
      <Labels pair={current} L={L} opacity={swap} dy={(1 - swap) * 12 * k * 0.5} />
      <div
        style={{
          position: "absolute",
          right: PAD * k,
          top: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          gap: GAP * k,
          background: C.island,
          paddingLeft: GAP * k,
        }}
      >
        <span style={tool}>
          <Gear size={16 * k} />
        </span>
        <span style={{ width: k, height: 16 * k, background: C.lineControl, flex: "none" }} />
        <span style={tool}>
          <Exit size={16 * k} />
        </span>
      </div>
    </div>
  );
};
