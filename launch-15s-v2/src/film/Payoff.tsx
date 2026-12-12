import React from "react";
import { BurnedInSubtitle } from "../../../launch-15s/src/film/Footage";
import { ease, sp, tween } from "../../../launch-15s/src/film/motion";
import { MONTAGE } from "../../../launch-15s/src/film/scenes";
import { ICE, T, type Layout } from "./base";
import { glyphRects } from "./Capture";

const FINAL = MONTAGE[MONTAGE.length - 1];
const [SCREEN_CUE, OCR_CUE, TRANSLATE_CUE] = T.payoff.labels;

// 0 → 1 → 0 across the exploded view.
export function exploded(f: number): number {
  return tween(f, [T.payoff.start + 4, T.payoff.start + 18], [0, 1]) * (1 - tween(f, [T.payoff.collapse, T.payoff.collapse + 12], [0, 1]));
}

// How far the layers stand apart, 0..1.
export function separation(f: number): number {
  return 1 - sp(f, T.payoff.collapse, { damping: 28, stiffness: 260 });
}

// A short flare when a layer is named.
export function pulse(f: number, cue: number): number {
  const order = T.payoff.labels.indexOf(cue);
  const waves = [cue, T.payoff.statement + order * 4, T.payoff.statement + 30 + order * 4];
  return waves.reduce((acc, at) => Math.max(acc, f < at ? 0 : Math.exp(-(f - at) / 9)), 0);
}

export const cues = { screen: SCREEN_CUE, ocr: OCR_CUE, translate: TRANSLATE_CUE };

// A sheet of glass the size of the screen: each stage of the pipeline gets its
// own, so the layers read as objects, not floating text.
export const Pane: React.FC<{ f: number; L: Layout; cue: number }> = ({ f, L, cue }) => {
  const visible = exploded(f);
  if (visible <= 0) return null;
  const lit = pulse(f, cue);
  const again = T.payoff.statement + T.payoff.labels.indexOf(cue) * 4;
  const sweep = f < again - 2 ? tween(f, [cue - 2, cue + 26], [-0.5, 1.5], ease.outSoft) : tween(f, [again - 2, again + 30], [-0.5, 1.5], ease.outSoft);
  const edge = (alpha: number, z: number) => (
    <div
      key={z}
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 22 * L.u,
        border: `${2 * L.u}px solid rgba(${ICE},${alpha})`,
        boxSizing: "border-box",
        transform: `translateZ(${z}px)`,
      }}
    />
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: visible, transformStyle: "preserve-3d" }}>
      {/* Thickness: the rim repeated a few pixels behind itself. */}
      {[5, 4, 3, 2, 1].map((i) => edge(0.07, -i * 3.2 * L.u))}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 22 * L.u,
          overflow: "hidden",
          background: `linear-gradient(125deg, rgba(${ICE},${0.075 + 0.05 * lit}) 0%, rgba(${ICE},0.012) 42%, rgba(${ICE},0.04) 100%)`,
          boxShadow: `inset 0 0 ${90 * L.u}px rgba(${ICE},${0.05 + 0.1 * lit})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${sweep * 100 - 22}%`,
            width: "44%",
            background: `linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.11) 50%, rgba(255,255,255,0) 100%)`,
            transform: "skewX(-18deg)",
          }}
        />
      </div>
      {edge(0.3 + 0.5 * lit, 0)}
    </div>
  );
};

// What the recognizer read, lifted off the footage onto its own sheet.
export const RecognizedText: React.FC<{ f: number; L: Layout }> = ({ f, L }) => {
  const visible = exploded(f);
  if (visible <= 0) return null;
  const { rects } = glyphRects(FINAL.lines[0], FINAL.source, L);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: visible }}>
      <BurnedInSubtitle line={FINAL.lines[0]} lang={FINAL.source} L={L} color="#dce8ff" shadow={false} />
      {rects.map((r, i) => {
        const at = OCR_CUE - 4 + i * 1.6;
        const pop = sp(f, at, { damping: 11, stiffness: 300 });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r.x,
              top: r.y,
              width: r.w,
              height: r.h,
              border: `${2 * L.u}px solid rgba(170, 205, 255, 0.9)`,
              borderRadius: 5 * L.u,
              background: "rgba(170, 205, 255, 0.08)",
              opacity: Math.min(1, pop * 1.5),
              transform: `scale(${0.6 + 0.4 * pop})`,
            }}
          />
        );
      })}
    </div>
  );
};

// A shaft of light from the subtitle on the screen up to the capture frame:
// four thin walls standing between the two layers.
export const Shaft: React.FC<{ f: number; L: Layout; depth: number }> = ({ f, L, depth }) => {
  const visible = exploded(f);
  if (visible <= 0 || depth < 2) return null;
  const { box } = L;
  const lit = 0.5 + 0.5 * pulse(f, OCR_CUE);
  const alpha = 0.3 * visible * lit;
  const along = (direction: string) => `linear-gradient(${direction}, rgba(${ICE},0) 0%, rgba(${ICE},${alpha}) 100%)`;
  return (
    <>
      {[box.y, box.y + box.h].map((y) => (
        <div
          key={`h${y}`}
          style={{ position: "absolute", left: box.x, top: y, width: box.w, height: depth, transformOrigin: "0 0", transform: "rotateX(90deg)", background: along("180deg") }}
        />
      ))}
      {[box.x, box.x + box.w].map((x) => (
        <div
          key={`v${x}`}
          style={{ position: "absolute", left: x, top: box.y, width: depth, height: box.h, transformOrigin: "0 0", transform: "rotateY(-90deg)", background: along("90deg") }}
        />
      ))}
    </>
  );
};
