import React from "react";
import { Easing, Img, staticFile } from "remotion";
import { BurnedInSubtitle, OVERSCAN } from "../../../launch-15s/src/film/Footage";
import { tween } from "../../../launch-15s/src/film/motion";
import { HERO, MONTAGE, type Line, type Scene } from "../../../launch-15s/src/film/scenes";
import { T, type Layout, type Rect } from "./base";

// Every scene in flight order: the hero, then one per montage cut.
export const SCENES: readonly Scene[] = [HERO, ...MONTAGE];
const CUTS = T.montage.cuts;

// A cut is a dive: it starts a few frames early so the old world is rushing
// past the lens on the beat itself, and the new one settles just after it.
export function rushWindow(i: number): [number, number] {
  const next = i + 1 < CUTS.length ? CUTS[i + 1] : T.payoff.start;
  return next - CUTS[i] <= 15 ? [4, 5] : [5, 7];
}

const RUSH = Easing.bezier(0.7, 0, 0.22, 1);

// Position along the corridor of worlds: 0 on the hero, n on the n-th cut.
export function travel(f: number): number {
  let p = 0;
  for (let i = 0; i < CUTS.length; i++) {
    const [pre, post] = rushWindow(i);
    p += tween(f, [CUTS[i] - pre, CUTS[i] + post], [0, 1], RUSH);
  }
  return p;
}

export function sceneIndexAt(f: number): number {
  let index = 0;
  for (let i = 0; i < CUTS.length; i++) if (f >= CUTS[i]) index = i + 1;
  return index;
}

export function lineOf(index: number, f: number): Line {
  if (index === 0) return HERO.lines[f >= T.magic.line2 ? 1 : 0];
  return SCENES[index].lines[0];
}

const DEPTH = 1.5;

const World: React.FC<{
  index: number;
  d: number;
  f: number;
  L: Layout;
  clip: Rect | null;
  clipRadius: number;
  text: number;
}> = ({ index, d, f, L, clip, clipRadius, text }) => {
  const scene = SCENES[index];
  const ex = (OVERSCAN / 2) * L.W;
  const ey = (OVERSCAN / 2) * L.H;
  const ahead = Math.max(0, d);
  const scale = 1 / (1 + DEPTH * Math.max(d, -0.6));
  // Worlds ahead hang off the flight line, so each dive swerves a little.
  const side = index % 2 ? 1 : -1;
  const ox = Math.sin(index * 2.1 + 0.5) * 0.17 * L.W * d;
  const oy = -Math.cos(index * 1.3) * 0.06 * L.H * d;
  const ry = side * 16 * ahead;
  const rz = Math.sin(index * 1.7) * 5 * d;
  const passing = d < 0 ? tween(d, [-0.44, -0.05], [0, 1]) : 1;
  const fog = Math.min(1, ahead / 1.6);
  const started = index === 0 ? 0 : CUTS[index - 1];
  const age = Math.max(0, f - started);
  const inset = clip
    ? `inset(${ey + clip.y}px ${ex + L.W - clip.x - clip.w}px ${ey + L.H - clip.y - clip.h}px ${ex + clip.x}px round ${clipRadius}px)`
    : undefined;
  return (
    <div
      style={{
        position: "absolute",
        left: -ex,
        top: -ey,
        width: L.W + 2 * ex,
        height: L.H + 2 * ey,
        transformOrigin: `${ex + L.W / 2}px ${ey + L.box.y + L.box.h / 2}px`,
        transform: `translate(${ox}px, ${oy}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`,
        opacity: passing,
        clipPath: inset,
        overflow: "hidden",
        background: "#05070c",
        borderRadius: ahead > 0.02 ? 26 * L.u : 0,
        filter: ahead > 0.02 ? `blur(${ahead * 5 * L.u}px) brightness(${1 - 0.5 * fog})` : undefined,
        boxShadow: ahead > 0.02 ? `0 0 0 ${3 * L.u}px rgba(232,238,247,${0.22 * Math.min(1, ahead * 3)})` : undefined,
      }}
    >
      <Img
        src={staticFile(`scenes/photo/${scene.backdrop}.jpg`)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translateX(${-age * 0.12 * L.u}px) scale(${1.02 + age * 0.00022})`,
        }}
      />
      <div style={{ position: "absolute", left: ex, top: ey, width: L.W, height: L.H }}>
        <BurnedInSubtitle line={lineOf(index, f)} lang={scene.source} L={L} opacity={text} />
      </div>
    </div>
  );
};

// The footage layer. Between cuts it is one full-frame picture; on a cut the
// camera dives through it into the next world waiting behind.
export const Worlds: React.FC<{ f: number; L: Layout; clip: Rect | null; clipRadius: number; text: number }> = ({ f, L, clip, clipRadius, text }) => {
  const p = travel(f);
  const planes: React.ReactNode[] = [];
  for (let i = SCENES.length - 1; i >= 0; i--) {
    const d = i - p;
    if (d < -0.58 || d > 3.2) continue;
    planes.push(<World key={i} index={i} d={d} f={f} L={L} clip={clip} clipRadius={clipRadius} text={text} />);
  }
  return <>{planes}</>;
};
