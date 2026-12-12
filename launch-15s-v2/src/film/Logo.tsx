import React from "react";
import { mixColor } from "../../../launch-15s/src/film/Capture";
import { ease, mix, sp, tween } from "../../../launch-15s/src/film/motion";
import { MONTAGE } from "../../../launch-15s/src/film/scenes";
import { measure, units } from "../../../launch-15s/src/film/text";
import { C, FONT_DISPLAY, FONT_TEXT, ICE, ICON, T, iconPart, mixRect, type Layout, type Rect } from "./base";
import { glyphRects } from "./Capture";

const FINAL = MONTAGE[MONTAGE.length - 1];
const TAGLINE = "Translate the subtitles already on your screen.";
const META = "Windows 11  ·  Free and open source";
const ICON_SIZE = 250;

function wordmarkFont(L: Layout): string {
  return `600 ${(L.portrait ? 118 : 132) * L.u}px ${FONT_DISPLAY}`;
}

function lockup(L: Layout) {
  const size = ICON_SIZE * L.u;
  const gap = 46 * L.u;
  const wordWidth = measure("Meowcal Sub", wordmarkFont(L)) - 3.4 * L.u * 10;
  const y = L.H / 2 - (L.portrait ? 170 : 44) * L.u;
  const x = L.portrait ? L.W / 2 - size / 2 : L.W / 2 - (size + gap + wordWidth) / 2;
  return { size, gap, wordWidth, y, x };
}

// Where the icon sits: centred while it forms, then it steps aside for the name.
export function iconRect(f: number, L: Layout): Rect {
  const { size, x, y } = lockup(L);
  const settle = sp(f, T.brand.wordmark, { damping: 20, stiffness: 120 });
  return { x: mix(L.W / 2 - size / 2, x, settle), y: mix(L.H / 2 - size / 2, y - size / 2, settle), w: size, h: size };
}

// How far the three layers have become the icon, 0..1.
export function morphAt(f: number): number {
  return tween(f, [T.brand.morph, T.brand.hit - 2], [0, 1], ease.inOut);
}

// The footage layer's outline on its way to the icon's tile.
export function tileAt(f: number, L: Layout): { rect: Rect; radius: number } {
  const m = morphAt(f);
  const icon = iconRect(f, L);
  const target = iconPart(icon, ICON.tile);
  return {
    rect: mixRect({ x: 0, y: 0, w: L.W, h: L.H }, target, m),
    radius: mix(22 * L.u, (ICON.tile.r * icon.w) / 128, m),
  };
}

// The exploded layers fold into the app icon (docs/assets/logo.svg): the
// screen becomes its tile, the capture frame its outlined front card, the
// subtitle line its two bars, and the translation plate the lavender card.
export const Logo: React.FC<{ f: number; L: Layout }> = ({ f, L }) => {
  if (f < T.brand.morph) return null;
  const { u, k, box, plate } = L;
  const m = morphAt(f);
  const icon = iconRect(f, L);
  const s = icon.w / 128;
  const hit = T.brand.hit;
  const sinceHit = f - hit;
  // Duang: the finished icon overshoots and settles on the downbeat.
  const bump = sinceHit < 0 ? 0 : 0.13 * Math.exp(-sinceHit / 6.5) * Math.cos(sinceHit * 0.42);
  const tile = tileAt(f, L);
  const surface = tween(m, [0.2, 0.75], [0, 1], ease.inOut);

  const back = mixRect(plate, iconPart(icon, ICON.back), m);
  const front = mixRect(box, iconPart(icon, ICON.front), m);
  const cardRadius = (from: number) => mix(from, ICON.front.r * s, m);
  const ink = tween(m, [0.15, 0.7], [0, 1], ease.inOut);

  const { left, right, size } = glyphRects(FINAL.lines[0], FINAL.source, L);
  const textRect = { x: left, y: box.y + box.h / 2 - size * 0.34, w: right - left, h: size * 0.68 };
  const bars = tween(m, [0.03, 0.16], [0, 1], ease.linear);
  const split = tween(m, [0.4, 1], [0, 1], ease.inOut);
  const bar1 = mixRect(textRect, iconPart(icon, ICON.bar1), m);
  const bar2 = mixRect(bar1, iconPart(icon, ICON.bar2), split);
  const sheen = tween(f, [hit + 4, hit + 44], [-0.7, 1.7], ease.inOut);
  const glow = tween(f, [hit - 4, hit + 26], [0, 1], ease.outSoft);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          left: icon.x + icon.w / 2 - 700 * u,
          top: icon.y + icon.h / 2 - 700 * u,
          width: 1400 * u,
          height: 1400 * u,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(182,167,223,0.17) 0%, rgba(182,167,223,0) 60%)",
          opacity: glow,
          transform: `scale(${0.7 + 0.3 * glow})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: `${icon.x + icon.w / 2}px ${icon.y + icon.h / 2}px`,
          transform: `scale(${1 + bump})`,
        }}
      >
        {/* Tile: the icon's surface arrives over the shrinking footage. */}
        <div
          style={{
            position: "absolute",
            left: tile.rect.x,
            top: tile.rect.y,
            width: tile.rect.w,
            height: tile.rect.h,
            borderRadius: tile.radius,
            background: `linear-gradient(135deg, ${C.tileA}, ${C.tileB})`,
            opacity: surface,
            overflow: "hidden",
            boxShadow: `0 ${30 * u}px ${90 * u}px rgba(0,0,0,${0.55 * m})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${sheen * 100 - 30}%`,
              width: "60%",
              background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0) 100%)",
              transform: "skewX(-20deg)",
            }}
          />
        </div>
        {/* Back card: the translation plate turns lavender. */}
        <div
          style={{
            position: "absolute",
            left: back.x,
            top: back.y,
            width: back.w,
            height: back.h,
            borderRadius: cardRadius(10 * k),
            background: `linear-gradient(135deg, ${mixColor(C.plateDark, C.lavenderA, ink)}, ${mixColor(C.plateDark, C.lavenderB, ink)})`,
          }}
        />
        {/* Front card: the capture frame thickens and fills. */}
        <div
          style={{
            position: "absolute",
            left: front.x,
            top: front.y,
            width: front.w,
            height: front.h,
            boxSizing: "border-box",
            borderRadius: cardRadius(8 * k) + mix(0, ICON.front.stroke * s * 0.5, m),
            border: `${mix(2 * k, ICON.front.stroke * s, m)}px solid ${mixColor(`rgba(${ICE},0.52)`, C.ivory, ink)}`,
            background: mixColor("rgba(32,33,42,0)", C.cardInk, ink),
          }}
        />
        {/* Bars: the subtitle line condenses into two strokes. */}
        {[bar2, bar1].map((bar, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: bar.x,
              top: bar.y,
              width: bar.w,
              height: bar.h,
              borderRadius: bar.h / 2,
              background: C.ivory,
              opacity: i === 0 ? Math.min(1, split * 3) : bars,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export const BrandText: React.FC<{ f: number; L: Layout }> = ({ f, L }) => {
  const { wordmark, tagline, meta } = T.brand;
  if (f < wordmark) return null;
  const { u } = L;
  const { size, gap, wordWidth, y, x } = lockup(L);
  const icon = iconRect(f, L);
  const wordReveal = tween(f, [wordmark + 4, wordmark + 30], [0, 1], ease.out);
  const wordX = L.portrait ? L.W / 2 - wordWidth / 2 : x + size + gap;
  const wordY = L.portrait ? y + size / 2 + 40 * u : y - 132 * u * 0.62;
  const taglineTop = L.portrait ? wordY + 190 * u : y + size / 2 + 62 * u;
  const tagSize = (L.portrait ? 44 : 46) * u;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          left: wordX,
          top: wordY,
          font: wordmarkFont(L),
          letterSpacing: -3.4 * u,
          color: C.ivory,
          whiteSpace: "nowrap",
          // Slides out from behind the icon: nothing left of its right edge shows.
          clipPath: L.portrait
            ? undefined
            : `inset(-20% ${(1 - wordReveal) * 100}% -20% ${Math.max(0, icon.x + size + 4 * u - (wordX - (1 - wordReveal) * 60 * u))}px)`,
          opacity: L.portrait ? wordReveal : 1,
          transform: `translateX(${(1 - wordReveal) * (L.portrait ? 0 : -60) * u}px) translateY(${L.portrait ? (1 - wordReveal) * 30 * u : 0}px)`,
        }}
      >
        Meowcal Sub
      </div>

      <div
        style={{
          position: "absolute",
          left: L.W * 0.06,
          right: L.W * 0.06,
          top: taglineTop,
          textAlign: "center",
          font: `500 ${tagSize}px ${FONT_TEXT}`,
          lineHeight: 1.3,
          color: C.text2,
        }}
      >
        {units(TAGLINE, "en-US").map((word, i) => {
          const rise = sp(f, tagline + i * 1.6, { damping: 18, stiffness: 200 });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                opacity: Math.min(1, rise * 1.5),
                transform: `translateY(${(1 - rise) * 24 * u}px)`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: taglineTop + tagSize * (L.portrait ? 3.2 : 2.0),
          textAlign: "center",
          whiteSpace: "pre",
          font: `600 ${32 * u}px ${FONT_TEXT}`,
          letterSpacing: 0.5 * u,
          color: C.text3,
          opacity: tween(f, [meta, meta + 14], [0, 1], ease.outSoft),
          transform: `translateY(${tween(f, [meta, meta + 18], [16, 0], ease.out) * u}px)`,
        }}
      >
        {META}
      </div>
    </div>
  );
};
