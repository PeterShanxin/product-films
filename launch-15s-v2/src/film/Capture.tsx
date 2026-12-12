import React from "react";
import { sourceFont, sourceSizeFor } from "../../../launch-15s/src/film/Footage";
import { ease, mix, sp, tween } from "../../../launch-15s/src/film/motion";
import { HERO, MONTAGE, type Line } from "../../../launch-15s/src/film/scenes";
import { layoutUnits } from "../../../launch-15s/src/film/text";
import { C, ICE, T, type Layout, type Rect } from "./base";
import { rushWindow } from "./Worlds";

// The box the viewer drags: it grows under the cursor and then stays put for
// the rest of the film.
export function boxAt(f: number, L: Layout): Rect | null {
  const { press, dragEnd } = T.hook;
  if (f < press) return null;
  const p = tween(f, [press + 2, dragEnd], [0, 1], ease.drag);
  const py = tween(f, [press + 2, dragEnd - 6], [0, 1], ease.drag);
  return { x: L.box.x, y: L.box.y, w: L.box.w * p, h: L.box.h * py };
}

function cursorAt(f: number, L: Layout): { x: number; y: number; opacity: number } {
  const { cursorIn, cursorArrive, press, dragEnd } = T.hook;
  if (f < press) {
    const p = tween(f, [cursorIn, cursorArrive], [0, 1], ease.out);
    return {
      x: mix(L.W * 0.9, L.box.x, p),
      y: mix(L.H * 1.1, L.box.y, p) - Math.sin(p * Math.PI) * 90 * L.u,
      opacity: f < cursorIn ? 0 : 1,
    };
  }
  const box = boxAt(Math.min(f, dragEnd), L)!;
  const leave = tween(f, [dragEnd + 8, dragEnd + 26], [0, 1], ease.in);
  return {
    x: box.x + box.w + leave * 140 * L.u,
    y: box.y + box.h + leave * 90 * L.u,
    opacity: 1 - tween(f, [dragEnd + 12, dragEnd + 24], [0, 1]),
  };
}

export interface ScanEvent {
  start: number;
  end: number;
  line: Line;
  lang: string;
}

// The hero lines are read at a pace you can watch; in the montage the dive
// hides the processing time and the line is read as the world settles.
export const SCANS: readonly ScanEvent[] = [
  { start: T.magic.scanStart, end: T.magic.scanEnd, line: HERO.lines[0], lang: HERO.source },
  { start: T.magic.line2 + 2, end: T.magic.line2ScanEnd, line: HERO.lines[1], lang: HERO.source },
  ...T.montage.cuts.map((cut, i) => ({
    start: cut + rushWindow(i)[1] - (rushWindow(i)[1] < 7 ? 4 : 3),
    end: cut + rushWindow(i)[1] + (rushWindow(i)[1] < 7 ? 0 : 2),
    line: MONTAGE[i].lines[0],
    lang: MONTAGE[i].source,
  })),
];

export function glyphRects(line: Line, lang: string, L: Layout): { rects: Rect[]; left: number; right: number; size: number } {
  const size = sourceSizeFor(line, lang, L);
  const { units, width } = layoutUnits(line.source, lang, sourceFont(lang, size));
  const left = L.W / 2 - width / 2;
  const cy = L.box.y + L.box.h / 2;
  const pad = 5 * L.u;
  const rects = units
    .filter((unit) => !unit.blank)
    .map((unit) => ({ x: left + unit.x - pad, y: cy - size * 0.62, w: unit.w + 2 * pad, h: size * 1.24 }));
  return { rects, left, right: left + width, size };
}

const Scan: React.FC<{ f: number; L: Layout; box: Rect }> = ({ f, L, box }) => {
  const scan = SCANS.find((s) => f >= s.start && f < s.end + 26);
  if (!scan) return null;
  const { rects, left, right } = glyphRects(scan.line, scan.lang, L);
  const p = tween(f, [scan.start, scan.end], [0, 1], ease.linear);
  const beamX = mix(left - 30 * L.u, right + 30 * L.u, p);
  const beamOpacity = f < scan.end ? 1 : 1 - tween(f, [scan.end, scan.end + 4], [0, 1]);
  return (
    <>
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden", borderRadius: 8 * L.k }}>
        <div
          style={{
            position: "absolute",
            left: beamX - box.x - 150 * L.u,
            top: 0,
            width: 150 * L.u,
            height: box.h,
            opacity: beamOpacity * 0.5,
            background: `linear-gradient(90deg, rgba(${ICE},0), rgba(${ICE},0.28))`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: beamX - box.x - 1.5 * L.u,
            top: 0,
            width: 3 * L.u,
            height: box.h,
            opacity: beamOpacity,
            background: "#ffffff",
            boxShadow: `0 0 ${16 * L.u}px ${4 * L.u}px rgba(190, 215, 255, 0.85)`,
          }}
        />
      </div>
      {rects.map((r, i) => {
        const hit = scan.start + ((r.x + r.w / 2 - (left - 30 * L.u)) / (right - left + 60 * L.u)) * (scan.end - scan.start);
        const t = f - hit;
        const opacity = t < 0 ? 0 : t < 2 ? t / 2 : 1 - tween(t, [8, 22], [0, 1]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r.x,
              top: r.y,
              width: r.w,
              height: r.h,
              opacity,
              border: `${1.6 * L.u}px solid rgba(170, 205, 255, 0.95)`,
              borderRadius: 4 * L.u,
              background: "rgba(170, 205, 255, 0.10)",
              transform: `scale(${1 + 0.12 * Math.max(0, 1 - t / 5)})`,
            }}
          />
        );
      })}
    </>
  );
};

const HANDLES: ReadonlyArray<[number, number]> = [
  [0, 0], [0.5, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1],
];

const Crosshair: React.FC<{ size: number; u: number }> = ({ size, u }) => (
  <svg width={size} height={size} viewBox="-24 -24 48 48" style={{ overflow: "visible" }}>
    <g strokeLinecap="round">
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <line x1="5" y1="0" x2="19" y2="0" stroke="rgba(0,0,0,0.75)" strokeWidth={5.5} />
          <line x1="5" y1="0" x2="19" y2="0" stroke="#ffffff" strokeWidth={2.4} />
        </g>
      ))}
      <circle r="1.6" fill="#ffffff" stroke="rgba(0,0,0,0.75)" strokeWidth={1.2 / u} />
    </g>
  </svg>
);

// The selector (selector.css) and, once confirmed, the overlay's capture
// frame (overlay.css), both at the film's 250 %: a 1 px ice line with corner
// brackets and handles becomes the 2 px rounded frame.
export const Capture: React.FC<{ f: number; L: Layout; lit: number }> = ({ f, L, lit }) => {
  const { u, k } = L;
  const box = boxAt(f, L);
  const confirm = T.hook.confirm;
  const running = tween(f, [confirm, confirm + 9], [0, 1], ease.outSoft);
  const dim = tween(f, [T.hook.dimIn, T.hook.dimIn + 12], [0, 0.5]) * (1 - tween(f, [confirm, confirm + 12], [0, 1]));
  const cursor = cursorAt(f, L);
  const press = T.hook.press;
  const squash = 1 - 0.2 * Math.sin(tween(f, [press - 1, press + 9], [0, 1], ease.linear) * Math.PI);
  const kickT = f - T.hook.release;
  const kick = kickT > 0 ? Math.exp(-kickT / 7) * Math.sin(kickT * 0.5) * 1.4 : 0;
  // The frame flashes as the selection is confirmed.
  const flash = f >= confirm ? Math.exp(-(f - confirm) / 6) : 0;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {dim > 0.001 ? (
        box && box.w > 1 ? (
          <div
            style={{
              position: "absolute",
              left: box.x,
              top: box.y,
              width: box.w,
              height: box.h,
              borderRadius: 8 * k * running,
              boxShadow: `0 0 0 ${4 * L.W}px rgba(0,0,0,${dim})`,
            }}
          />
        ) : (
          <div style={{ position: "absolute", inset: -2 * L.W, background: `rgba(0,0,0,${dim})` }} />
        )
      ) : null}

      {box && box.w > 1 ? (
        <div
          style={{
            position: "absolute",
            left: box.x,
            top: box.y,
            width: box.w,
            height: box.h,
            boxSizing: "border-box",
            borderRadius: 8 * k * running,
            border: `${mix(1, 2, running) * k}px solid rgba(${ICE},${Math.min(1, mix(0.7, 0.52, running) + 0.45 * flash + 0.38 * lit)})`,
            boxShadow: `inset 0 0 0 ${k}px rgba(0,0,0,${0.35 * running}), 0 0 ${40 * u}px rgba(190,210,255,${0.5 * flash + 0.3 * lit})`,
          }}
        >
          {[
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1],
          ].map(([cx, cy]) => (
            <span
              key={`${cx}${cy}`}
              style={{
                position: "absolute",
                left: cx ? undefined : -2 * k,
                right: cx ? -2 * k : undefined,
                top: cy ? undefined : -2 * k,
                bottom: cy ? -2 * k : undefined,
                width: 12 * k,
                height: 12 * k,
                opacity: 1 - running,
                borderColor: C.accent,
                borderStyle: "solid",
                borderWidth: 0,
                [cy ? "borderBottomWidth" : "borderTopWidth"]: 2 * k,
                [cx ? "borderRightWidth" : "borderLeftWidth"]: 2 * k,
                transform: `translate(${(cx ? 1 : -1) * kick * 12 * u}px, ${(cy ? 1 : -1) * kick * 12 * u}px)`,
              }}
            />
          ))}
          {HANDLES.map(([hx, hy], i) => {
            const pop = sp(f, T.hook.release + 1 + i * 1.1, { damping: 10, stiffness: 300 });
            return (
              <span
                key={i}
                style={{
                  position: "absolute",
                  left: `${hx * 100}%`,
                  top: `${hy * 100}%`,
                  width: 7 * k,
                  height: 7 * k,
                  marginLeft: -3.5 * k,
                  marginTop: -3.5 * k,
                  borderRadius: 1.5 * k,
                  background: C.accent,
                  boxShadow: `0 0 0 ${k}px rgba(0,0,0,0.55)`,
                  transform: `scale(${pop})`,
                  opacity: 1 - running,
                }}
              />
            );
          })}
        </div>
      ) : null}

      {box && f < T.payoff.start ? <Scan f={f} L={L} box={box} /> : null}

      {cursor.opacity > 0 ? (
        <div
          style={{
            position: "absolute",
            left: cursor.x - 24 * u,
            top: cursor.y - 24 * u,
            opacity: cursor.opacity,
            transform: `scale(${squash})`,
          }}
        >
          <Crosshair size={48 * u} u={u} />
        </div>
      ) : null}
    </div>
  );
};
