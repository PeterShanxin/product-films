import React from "react";
import { Img, staticFile } from "remotion";
import { ease, mix, sp, tween } from "../../launch-15s/src/film/motion";
import { C, FONT_DISPLAY, ICON, iconPart, mixRect, type Rect } from "../../launch-15s-v2/src/film/base";
import { L, WIDE, unproject } from "./camera";
import { F, H, W } from "./clock";
import { fontFor } from "../../launch-15s/src/film/theme";
import { measure } from "../../launch-15s/src/film/text";
import { COPY, LANG } from "./locale";
import { ICON_RECT, SCENES } from "./particles";

// When each scene's picture takes over the screen.
const STARTS = [F.settle, ...F.relay];

// The video on the screen: one still per scene, pushed through on each cut.
export const Backdrop: React.FC<{ f: number }> = ({ f }) => {
  const index = STARTS.reduce((acc, start, i) => (f >= start ? i : acc), -1);
  const dim = (1 - 0.86 * tween(f, [F.pullback, F.pullback + 40], [0, 1])) * (1 - tween(f, [F.logo - 34, F.logo - 8], [0, 1]));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "hidden", isolation: "isolate", background: "#05070c" }}>
      {SCENES.map((scene, i) => {
        const start = STARTS[i];
        const age = f - start;
        const current = i === index;
        const leaving = i === index - 1 && f - STARTS[index] < 5;
        const opacity = current ? (i === 0 ? tween(f, [start, start + 44], [0, 1]) : Math.min(1, (age + 1) / 3)) : leaving ? 1 : 0;
        // Arrive pushed in and settle; leave by pushing through the lens.
        const scale = current ? 1.02 + 0.1 * Math.exp(-Math.max(0, age) / 5) + age * 0.00018 : 1.06 + (f - STARTS[index]) * 0.03;
        return (
          <Img
            key={scene.backdrop}
            src={staticFile(`scenes/photo/${scene.backdrop}.jpg`)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: opacity * dim,
              zIndex: current ? 1 : 0,
              transform: `scale(${scale})`,
            }}
          />
        );
      })}
      <div style={{ position: "absolute", inset: 0, zIndex: 2, background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.34) 100%)" }} />
    </div>
  );
};

// The translation plate (overlay.css): as wide as the capture frame, 10 px
// under it, no outline. It opens just before the first words land in it.
export const PlateSurface: React.FC<{ f: number }> = ({ f }) => {
  const open = F.land - 32;
  if (f < open) return null;
  const { plate, k } = L;
  const enter = sp(f, open, { damping: 16, stiffness: 190 });
  const exit = tween(f, [F.pullback, F.pullback + 12], [0, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: plate.x,
        top: plate.y,
        width: plate.w,
        height: plate.h,
        borderRadius: 10 * k,
        background: C.plateDark,
        opacity: Math.min(1, enter * 1.6) * (1 - exit),
        transformOrigin: "50% 0%",
        transform: `scale(${mix(0.94, 1, enter)}, ${mix(0.4, 1, enter)})`,
      }}
    />
  );
};

const BEZEL: Rect = { x: -30, y: -30, w: W + 60, h: H + 60 };

function tileWorld(): Rect {
  const tile = iconPart(ICON_RECT, ICON.tile);
  const [x, y] = unproject(WIDE, tile.x, tile.y);
  return { x, y, w: tile.w / WIDE.s, h: tile.h / WIDE.s };
}

// The pulled-back view: the whole screen is one PC, and what the app read
// stays inside it. On the logo cue its outline closes into the icon's tile.
export const Laptop: React.FC<{ f: number }> = ({ f }) => {
  if (f < F.pullback) return null;
  const show = tween(f, [F.pullback + 6, F.pullback + 44], [0, 1]);
  const close = tween(f, [F.logo - 34, F.logo - 1], [0, 1], ease.in);
  const rect = mixRect(BEZEL, tileWorld(), close);
  const pulse = F.reel.reduce((acc, at) => acc + (f >= at ? Math.exp(-(f - at) / 8) : 0), 0);
  const gone = tween(f, [F.logo - 2, F.logo + 1], [0, 1]);
  const base = show * (1 - tween(f, [F.logo - 34, F.logo - 22], [0, 1]));
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          boxSizing: "border-box",
          borderRadius: mix(46, (ICON.tile.r * ICON_RECT.w) / 128 / WIDE.s, close),
          border: `${mix(13, 5, close)}px solid rgba(${mix(58, 150, Math.min(1, pulse + close))},${mix(62, 150, Math.min(1, pulse + close))},${mix(80, 190, Math.min(1, pulse + close))},1)`,
          boxShadow: `0 0 ${90 + 120 * pulse}px rgba(170,150,255,${0.1 + 0.4 * Math.min(1, pulse) + 0.3 * close}), inset 0 0 ${120 + 100 * pulse}px rgba(170,150,255,${0.25 * Math.min(1, pulse)})`,
          opacity: show * (1 - gone),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -210,
          top: H + 44,
          width: W + 420,
          height: 34,
          borderRadius: "6px 6px 44px 44px",
          background: "linear-gradient(180deg, #474b5e, #1f212c)",
          opacity: base,
        }}
      />
      <div style={{ position: "absolute", left: W / 2 - 150, top: H + 44, width: 300, height: 10, borderRadius: "0 0 10px 10px", background: "#15161d", opacity: base }} />
    </>
  );
};

const STATEMENT = COPY.statement;
const SLOT = COPY.slots;

// One plain claim, then one fixed word and a slot that rolls on three beats.
export const Claims: React.FC<{ f: number }> = ({ f }) => {
  if (f < F.statement - 2 || f > F.logo) return null;
  const size = 76 * L.u;
  const font = `600 ${size}px ${fontFor(LANG, FONT_DISPLAY)}`;
  // The fixed word and the widest slot word, centred as one line.
  const fixedWidth = measure(COPY.fixed, font);
  const gap = (LANG === "zh-CN" ? 0.04 : 0.26) * size;
  const lineWidth = fixedWidth + gap + Math.max(...SLOT.map((word) => measure(word, font)));
  const top = 868 * L.u;
  const leave = tween(f, [F.reel[0] - 10, F.reel[0] - 1], [0, 1], ease.in);
  const end = tween(f, [F.logo - 36, F.logo - 20], [0, 1], ease.in);
  const index = F.reel.reduce((acc, at, i) => (f >= at ? i : acc), -1);
  return (
    <>
      {leave < 1 ? (
        <div style={{ position: "absolute", left: 0, width: W, top, textAlign: "center", font, letterSpacing: -1.5 * L.u, color: C.text1, whiteSpace: "pre", opacity: 1 - leave, transform: `translateY(${-leave * 40 * L.u}px)` }}>
          {STATEMENT.map((word, i) => {
            const rise = sp(f, F.statement + i * 2.2, { damping: 17, stiffness: 210 });
            return (
              <span key={i} style={{ display: "inline-block", opacity: Math.min(1, rise * 1.6), transform: `translateY(${(1 - rise) * 34 * L.u}px)` }}>
                {word}
              </span>
            );
          })}
        </div>
      ) : null}
      {index >= 0 ? (
        <div style={{ position: "absolute", left: W / 2 - lineWidth / 2, top, height: size * 1.3, width: lineWidth + 40 * L.u, font, letterSpacing: -1.5 * L.u, whiteSpace: "pre", opacity: 1 - end, overflow: "hidden" }}>
          <span style={{ position: "absolute", left: 0, top: 0, lineHeight: `${size * 1.3}px`, color: C.text3, opacity: Math.min(1, (f - F.reel[0] + 1) / 4) }}>{COPY.fixed}</span>
          {SLOT.map((word, i) => {
            if (i > index + 0 || i < index - 1) return null;
            const inAt = F.reel[i];
            const roll = sp(f, inAt, { damping: 13, stiffness: 240 });
            const out = i < index ? sp(f, F.reel[i + 1], { damping: 20, stiffness: 260 }) : 0;
            return (
              <span
                key={word}
                style={{
                  position: "absolute",
                  left: fixedWidth + gap,
                  top: 0,
                  lineHeight: `${size * 1.3}px`,
                  color: C.text1,
                  opacity: Math.min(1, roll * 2) * (1 - Math.min(1, out * 1.4)),
                  transform: `translateY(${((1 - roll) * 1.1 - out * 1.1) * size}px)`,
                  filter: roll < 0.9 || (out > 0.02 && out < 0.9) ? `blur(${Math.abs(1 - roll - out) * 3 * L.u}px)` : undefined,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ) : null}
    </>
  );
};
