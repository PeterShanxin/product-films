import React from "react";
import { mixColor } from "../../../launch-15s/src/film/Capture";
import { ease, mix, sp, tween } from "../../../launch-15s/src/film/motion";
import { HERO, MONTAGE } from "../../../launch-15s/src/film/scenes";
import { fitSize, units } from "../../../launch-15s/src/film/text";
import { fontFor } from "../../../launch-15s/src/film/theme";
import { C, FONT_TEXT, T, type Layout } from "./base";
import { SCANS } from "./Capture";
import { rushWindow } from "./Worlds";

export interface PlateLine {
  start: number;
  // When the line before it leaves: a dive clears the plate as the old world
  // goes, so a translation is never shown against the wrong scene.
  clear: number;
  text: string;
  lang: string;
  light: boolean;
  stagger: number;
}

// A translation lands the moment its scan finishes reading the line.
export const PLATE_LINES: readonly PlateLine[] = SCANS.map((scan, i) => {
  const scene = i < 2 ? HERO : MONTAGE[i - 2];
  return {
    start: i === 0 ? T.magic.drop + 4 : scan.end,
    clear: i < 2 ? scan.end - 2 : T.montage.cuts[i - 2] - rushWindow(i - 2)[0] + (rushWindow(i - 2)[1] < 7 ? 0 : 2),
    text: i < 2 ? HERO.lines[i].translation : scene.lines[0].translation,
    lang: scene.target,
    light: scene.plate === "light",
    stagger: i < 2 ? 2.2 : rushWindow(i - 2)[1] < 7 ? 0.45 : 1.1,
  };
});

function plateFont(lang: string, size: number): string {
  return `500 ${size}px ${fontFor(lang, FONT_TEXT)}`;
}

const Words: React.FC<{ line: PlateLine; f: number; L: Layout; exit: number }> = ({ line, f, L, exit }) => {
  const size = fitSize(line.text, (s) => plateFont(line.lang, s), L.plateTextSize, L.plate.w - 40 * L.k);
  const parts = units(line.text, line.lang);
  return (
    <div
      lang={line.lang}
      style={{
        position: "absolute",
        inset: 0,
        // The app's padding is 8 px above and 10 px below the line.
        paddingBottom: 2 * L.k,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "pre",
        font: plateFont(line.lang, size),
        opacity: 1 - exit,
        transform: `translateY(${-exit * 22 * L.u}px)`,
        filter: exit > 0.01 ? `blur(${exit * 6 * L.u}px)` : undefined,
      }}
    >
      {parts.map((part, i) => {
        const t = f - line.start - i * line.stagger;
        const rise = sp(f, line.start + i * line.stagger, { damping: 15, stiffness: 240 });
        const blur = Math.max(0, 5 - t) * L.u;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: tween(t, [0, 5], [0, 1], ease.linear),
              transform: `translateY(${(1 - rise) * 30 * L.u}px)`,
              filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
            }}
          >
            {part}
          </span>
        );
      })}
    </div>
  );
};

// The app's subtitle plate (overlay.css): a translucent rounded plate with no
// outline, as wide as the capture frame and 10 px under it. `fade` hands it
// over to the logo's back card.
export const Plate: React.FC<{ f: number; L: Layout; lit: number; fade: number }> = ({ f, L, lit, fade }) => {
  if (f < T.magic.drop || fade >= 1) return null;
  const { u, k, plate, box } = L;
  const index = PLATE_LINES.reduce((acc, line, i) => (f >= line.clear ? i : acc), 0);
  const current = PLATE_LINES[index];
  const previous = index > 0 ? PLATE_LINES[index - 1] : null;
  const themeMix = previous && previous.light !== current.light ? tween(f, [current.start, current.start + 6], [0, 1]) : 1;
  const light = mix(previous?.light ? 1 : 0, current.light ? 1 : 0, themeMix);
  const exit = previous ? tween(f, [current.clear, current.clear + 5], [0, 1], ease.in) : 1;
  const emerge = sp(f, T.magic.drop, { damping: 13, stiffness: 150 });

  return (
    <div
      style={{
        position: "absolute",
        left: plate.x - 60 * u,
        top: box.y + box.h,
        width: plate.w + 120 * u,
        height: plate.y + plate.h - (box.y + box.h) + 80 * u,
        overflow: "hidden",
        opacity: 1 - fade,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 60 * u,
          top: plate.y - (box.y + box.h) - (1 - emerge) * (plate.h + 12 * k),
          width: plate.w,
          height: plate.h,
          borderRadius: 10 * k,
          background: mixColor(C.plateDark, C.plateLight, light),
          // Lifted off the screen in the exploded view, its edge catches the light.
          boxShadow: `0 0 0 ${1.5 * u}px rgba(${232}, ${238}, ${247}, ${0.4 * lit}), 0 0 ${50 * u}px rgba(190,210,255,${0.22 * lit})`,
          color: mixColor("#ffffff", C.plateLightInk, light),
          overflow: "hidden",
        }}
      >
        {previous && exit < 1 ? <Words line={previous} f={f} L={L} exit={exit} /> : null}
        <Words line={current} f={f} L={L} exit={tween(f, [T.brand.morph - 12, T.brand.morph - 1], [0, 1], ease.in)} />
      </div>
    </div>
  );
};
