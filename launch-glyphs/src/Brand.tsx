import React from "react";
import { mixColor } from "../../launch-15s/src/film/Capture";
import { ease, mix, sp, tween } from "../../launch-15s/src/film/motion";
import { MONTAGE } from "../../launch-15s/src/film/scenes";
import { measure, units } from "../../launch-15s/src/film/text";
import { C, FONT_DISPLAY, FONT_TEXT, ICE, ICON, iconPart, mixRect, type Layout, type Rect } from "../../launch-15s-v2/src/film/base";
import { F } from "./clock";
import { fontFor } from "../../launch-15s/src/film/theme";
import { COPY, LANG } from "./locale";
import { glyphRects } from "../../launch-15s-v2/src/film/Capture";

const FINAL = MONTAGE[MONTAGE.length - 1];
// The icon lands on the logo cue; the name, line and channels follow on theirs.
const T = { brand: { morph: F.logo - 40, hit: F.logo, wordmark: F.name - 4, tagline: F.tagline, meta: F.channels[0] - 14 } };
// Where it is live. One-colour marks: the Windows logo, GitHub's Invertocat
// (Octicons mark-github) and Microsoft's own Fluent "Store Microsoft" icon.
const CHANNELS = [
  { name: "Windows", box: 24, d: "M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z" },
  {
    name: "GitHub",
    box: 16,
    d: "M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z",
  },
  {
    name: "Microsoft Store",
    box: 24,
    d: "M8 3.75V6H2.75C2.33579 6 2 6.33579 2 6.75V18.25C2 19.7688 3.23122 21 4.75 21H19.25C20.7688 21 22 19.7688 22 18.25V6.75C22 6.33579 21.6642 6 21.25 6H16V3.75C16 2.7835 15.2165 2 14.25 2H9.75C8.7835 2 8 2.7835 8 3.75ZM9.75 3.5H14.25C14.3881 3.5 14.5 3.61193 14.5 3.75V6H9.5V3.75C9.5 3.61193 9.61193 3.5 9.75 3.5ZM8 13V9.5H11.5V13H8ZM8 17.5V14H11.5V17.5H8ZM16 13H12.5V9.5H16V13ZM12.5 17.5V14H16V17.5H12.5Z",
  },
];
const ICON_SIZE = 250;

function wordmarkFont(L: Layout): string {
  return `600 ${(L.portrait ? 118 : 132) * L.u}px ${fontFor(LANG, FONT_DISPLAY)}`;
}

function lockup(L: Layout) {
  const size = ICON_SIZE * L.u;
  const gap = 46 * L.u;
  const wordWidth = measure(COPY.name, wordmarkFont(L)) - 3.4 * L.u * (Array.from(COPY.name).length - 1);
  const y = L.H / 2 - (L.portrait ? 230 : 112) * L.u;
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
  const tagSize = (L.portrait ? 50 : 58) * u;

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
        {COPY.name}
      </div>

      <div
        style={{
          position: "absolute",
          left: L.W * 0.06,
          right: L.W * 0.06,
          top: taglineTop,
          textAlign: "center",
          font: `500 ${tagSize}px ${fontFor(LANG, FONT_TEXT)}`,
          lineHeight: 1.3,
          color: C.text2,
        }}
      >
        {/* Two halves, the film's own motif: what is on screen arrives quietly,
            then its answer resolves out of lavender, half a bar later. */}
        {COPY.tagline.map((part, p) =>
          units(part, LANG).map((word, i) => {
            const at = tagline + p * 30 + i * (LANG === "zh-CN" ? 3 : 4);
            const rise = sp(f, at, { damping: p ? 14 : 18, stiffness: p ? 170 : 200 });
            const settle = tween(f, [at, at + 26], [0, 1], ease.out);
            return (
              <span
                key={`${p}-${i}`}
                style={{
                  display: "inline-block",
                  whiteSpace: "pre",
                  marginLeft: p && i === 0 && LANG !== "zh-CN" ? "0.3em" : 0,
                  fontWeight: p ? 600 : 500,
                  color: p ? mixColor(C.lavenderA, C.ivory, settle) : C.text2,
                  opacity: Math.min(1, rise * 1.5),
                  filter: p ? `blur(${(1 - settle) * 10 * u}px)` : undefined,
                  textShadow: p ? `0 0 ${28 * u}px rgba(182,167,223,${0.55 * (1 - settle) + 0.12})` : undefined,
                  transform: `translateY(${(1 - rise) * (p ? 34 : 24) * u}px) scale(${p ? 1 + (1 - rise) * 0.18 : 1})`,
                }}
              >
                {word}
              </span>
            );
          }),
        )}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: taglineTop + tagSize * (L.portrait ? 3.3 : 2.15),
          textAlign: "center",
          font: `600 ${27 * u}px ${fontFor(LANG, FONT_TEXT)}`,
          letterSpacing: 5 * u,
          textTransform: "uppercase",
          color: C.text3,
          opacity: tween(f, [meta, meta + 14], [0, 1], ease.outSoft),
          transform: `translateY(${tween(f, [meta, meta + 18], [14, 0], ease.out) * u}px)`,
        }}
      >
        {COPY.nowOn}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: taglineTop + tagSize * (L.portrait ? 3.3 : 2.15) + 62 * u,
          display: "flex",
          flexDirection: L.portrait ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: (L.portrait ? 26 : 34) * u,
          font: `600 ${36 * u}px ${FONT_TEXT}`,
          color: C.text2,
          whiteSpace: "nowrap",
        }}
      >
        {CHANNELS.map(({ name, box, d }, i) => {
          const at = F.channels[i];
          const p = sp(f, at, { damping: 17, stiffness: 210 });
          const shown = Math.min(1, p * 1.6);
          return (
            <React.Fragment key={name}>
              {i > 0 && !L.portrait && <span style={{ width: 2 * u, height: 34 * u, background: "rgba(255,255,255,0.14)", opacity: shown }} />}
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 14 * u,
                  opacity: shown,
                  transform: `translateY(${(1 - p) * 20 * u}px)`,
                }}
              >
                <svg width={40 * u} height={40 * u} viewBox={`0 0 ${box} ${box}`} fill="currentColor">
                  <path d={d} />
                </svg>
                {name}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
