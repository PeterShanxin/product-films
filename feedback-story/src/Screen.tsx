import React from "react";
import { Freeze, OffthreadVideo, staticFile } from "remotion";
import { words, type Timeline } from "./clock";
import { Cursor } from "./Marks";
import { TAG } from "./Sprint";
import {
  bump, C, clamp, fade, FPS, glide, islandSpring, lerp, measure, mixRect, reveal, settle, UI, box, type Rect,
} from "./theme";
import { Easing, interpolate } from "remotion";

// ── The screen, in the overlay's own CSS pixels ──────────────────────────────
// A 1920 × 1080 laptop panel at 150 % scaling is 1280 × 720 CSS px; Sintel
// (2.35:1) plays letterboxed. Every overlay size below is the app's CSS value
// (src/styles/overlay.css, overlay-island.css, island markup in overlay.html).
const SW = 1280;
const SH = 720;
const PICTURE = { y: (SH - SW / (1920 / 818)) / 2, h: SW / (1920 / 818) };
// Wide enough for Sintel's longest line ("I've been alone for as long as I can remember.") and
// tall enough for its two-line cue ("Someone very dear? / A kindred spirit?"), 6 px clear each side.
export const REGION = { x: 280, y: 516, w: 720, h: 84 };
const FONT = 36; // plate text size; the app allows 20–48 (overlay-appearance.js)
const PLATE_H = 8 + 10 + FONT * 1.4 + 2;
const PLATE_HOME = { x: REGION.x, y: REGION.y + REGION.h + 10 };
const PLATE_PIN = { x: REGION.x, y: (PICTURE.y - PLATE_H) / 2 };
const CLIP_START = 133.0; // public/footage/sintel-tent.mp4 starts here in Sintel
const SCREEN_CLIP = 24.5; // and lasts this long

// Sintel's own English subtitles and its published Chinese file (CC BY 3.0); the Japanese
// lines are written for the film (the app's local model may word them differently).
const LINES = [
  { from: 135.0, to: 137.5, en: ["I'm searching for someone."], hans: "我在寻找一个人", ja: "人を探しているの。" },
  { from: 138.0, to: 142.2, en: ["Someone very dear?", "A kindred spirit?"], hans: "某人，一个很亲的人吗？很好的人？", ja: "大切な人？ 心の通じ合う人？" },
  { from: 143.4, to: 145.0, en: ["A dragon."], hans: "一只龙", ja: "ドラゴンよ。" },
  { from: 148.85, to: 151.75, en: ["A dangerous quest for a lone hunter."], hans: "一名孤独猎手的危险任务", ja: "孤独な狩人には危険な旅だ。" },
  { from: 152.95, to: 155.87, en: ["I've been alone for as long as I can remember."], hans: "我从记事起就是独自一人了", ja: "物心ついた時から、ずっと一人だった。" },
];
const LATENCY = 0.7; // capture → translated line on the plate
const CLEAR = 0.25; // the line leaves the screen → the plate clears

type Camera = { cx: number; cy: number; z: number; ox: number; oy: number };
const toCanvas = (cam: Camera, x: number, y: number) => ({ x: cam.ox + (x - cam.cx) * cam.z, y: cam.oy + (y - cam.cy) * cam.z });

// ── Island faces ─────────────────────────────────────────────────────────────
type Face = "started" | "preparing" | "waiting" | "controls" | "picker" | "farewell";
const SRC = "英语（美国）";
const ui = (s: string) => measure(s, 13, 400, UI);
const uiBold = (s: string) => measure(s, 13, 600, UI);
const BTN = 32;
const pairW = (tgt: string) => 10 + ui(SRC) + 6 + 14 + 6 + ui(tgt) + 10;
const faceSize = (face: Face, tgt: string): { w: number; h: number } => {
  switch (face) {
    case "started": return { w: 14 + ui(SRC) + 6 + 14 + 6 + ui(tgt) + 6 + BTN + 6 + 1 + 6 + BTN + 7, h: 46 };
    case "preparing": return { w: 14 + 16 + 6 + ui("正在加载翻译模型…") + 6 + ui("3 秒") + 6 + BTN + 7, h: 46 };
    case "waiting": return { w: 7 + pairW(tgt) + 3 + ui("正在等待字幕…") + 3 + BTN + 3 + 1 + 3 + BTN + 7, h: 42 };
    case "controls": return { w: 7 + pairW(tgt) + 3 + 8 + ui("0.8 秒") + 6 + 3 + BTN + 3 + 1 + 3 + BTN + 7, h: 42 };
    case "picker": return { w: 318, h: 362 };
    case "farewell": return { w: 14 + 16 + 8 + ui("翻译已停止，妙影仍在后台运行") + 14, h: 46 };
  }
};
const islandRect = (s: { w: number; h: number }): Rect => ({
  x: REGION.x + REGION.w - 22 - s.w, y: REGION.y - 10 - s.h, w: s.w, h: s.h, r: Math.min(s.h / 2, 20),
});

export const Gear: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);
const ExitGlyph = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m16 17 5-5-5-5M21 12H9M9 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
  </svg>
);
const Arrow = ({ color = C.text3 }: { color?: string }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
);
const Tool: React.FC<{ children: React.ReactNode; hover?: number }> = ({ children, hover = 0 }) => (
  <div style={{ width: BTN, height: BTN, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", color: C.text1, background: `rgba(232,238,247,${0.12 * hover})` }}>
    {children}
  </div>
);
const Tools: React.FC<{ gap: number; hoverExit?: number }> = ({ gap, hoverExit = 0 }) => (
  <>
    <Tool><Gear /></Tool>
    <div style={{ width: 1, height: 16, background: C.lineControl, margin: `0 ${gap}px` }} />
    <Tool hover={hoverExit}><ExitGlyph /></Tool>
  </>
);

const FaceView: React.FC<{ face: Face; tgt: string; t: number; flash?: number; hoverExit?: number; pick?: number; hoverPass?: number; spin: number }> = ({
  face, tgt, flash = 0, hoverExit = 0, pick = 0, hoverPass = 0, spin,
}) => {
  const row: React.CSSProperties = { display: "flex", alignItems: "center", height: "100%", fontFamily: UI, fontSize: 13, lineHeight: "18px", color: C.text1, whiteSpace: "nowrap" };
  const pair = (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 32, padding: "0 10px", borderRadius: 999, background: `rgba(232,238,247,${0.28 * flash})` }}>
      <span>{SRC}</span><Arrow /><span>{tgt}</span>
    </div>
  );
  if (face === "started") {
    return (
      <div style={{ ...row, padding: "7px 7px 7px 14px", gap: 6 }}>
        <span>{SRC}</span><Arrow /><span>{tgt}</span><Tools gap={6} />
      </div>
    );
  }
  if (face === "preparing") {
    return (
      <div style={{ ...row, padding: "7px 7px 7px 14px", gap: 6 }}>
        <svg width="16" height="16" viewBox="0 0 16 16" style={{ transform: `rotate(${spin}deg)` }}>
          <circle cx="8" cy="8" r="6" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
          <circle cx="8" cy="8" r="6" fill="none" stroke={C.accent} strokeWidth="2" strokeDasharray="10 28" strokeLinecap="round" />
        </svg>
        <span>正在加载翻译模型…</span>
        <span style={{ color: C.text3 }}>3 秒</span>
        <Tool><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m7 7 10 10M17 7 7 17" /></svg></Tool>
      </div>
    );
  }
  if (face === "waiting" || face === "controls") {
    return (
      <div style={{ ...row, padding: "5px 7px", gap: 3 }}>
        {pair}
        {face === "waiting" ? <span>正在等待字幕…</span> : <span style={{ color: C.text3, padding: "0 6px 0 8px" }}>0.8 秒</span>}
        <Tools gap={3} hoverExit={hoverExit} />
      </div>
    );
  }
  if (face === "farewell") {
    return (
      <div style={{ ...row, padding: "7px 14px", gap: 8, justifyContent: "center" }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.text2} strokeWidth="2" strokeLinecap="round"><path d="M9 6 4 12l5 6M4 12h12" /></svg>
        <span style={{ color: C.text2 }}>翻译已停止，妙影仍在后台运行</span>
      </div>
    );
  }
  // Language picker (island-language-picker.ts).
  const langs = ["简体中文", "繁體中文", "日语", "韩语", "英语（美国）", "西班牙语", "法语", "德语"];
  const target = pick > 0.5 ? "日语" : "简体中文";
  const item = (name: string, on: boolean, off = false, hover = 0) => (
    <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 28, padding: "0 8px", borderRadius: 8, background: on ? "rgba(232,238,247,0.16)" : `rgba(232,238,247,${0.08 * hover})`, color: on ? C.text1 : C.text2, opacity: off ? 0.5 : 1 }}>
      <span>{name}</span>
      <span style={{ visibility: on ? "visible" : "hidden" }}>✓</span>
    </div>
  );
  return (
    <div style={{ padding: "10px 10px 12px 14px", fontFamily: UI, fontSize: 13, lineHeight: "18px", color: C.text1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <strong style={{ fontWeight: 600 }}>翻译语言</strong>
        <div style={{ width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m7 7 10 10M17 7 7 17" /></svg>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 6 }}>
        <div style={{ display: "grid", gap: 2 }}>
          <span style={{ margin: "0 0 4px 8px", color: C.text3, fontSize: 12 }}>源语言</span>
          {langs.map((l) => item(l, l === SRC, l === "韩语"))}
        </div>
        <div style={{ marginTop: 22, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", color: C.text2 }}>⇄</div>
        <div style={{ display: "grid", gap: 2 }}>
          <span style={{ margin: "0 0 4px 8px", color: C.text3, fontSize: 12 }}>目标语言</span>
          {langs.map((l) => item(l, l === target, false, l === "韩语" ? hoverPass : 0))}
        </div>
      </div>
    </div>
  );
};
void uiBold;

// ── Scene schedule ───────────────────────────────────────────────────────────
// A real session, at a pace the eye can follow: loading → waiting → the first
// translated line → a click on the language pair opens the picker → 日语 →
// the plate clears (as the app does on a language change) and the next line
// arrives in Japanese → a click on exit → farewell → the island folds away.
/** 「翻译岛」 spoken, snapped to the 16th-note grid; the score puts its glint here too. */
export const islandShine = (tl: Timeline) => {
  const w = words(tl, "i1");
  return Math.round((w[w.length - 1]?.start ?? tl.cues.islandName + 2) * 8) / 8;
};
const islandSchedule = (tl: Timeline) => {
  const c = tl.cues;
  const w = words(tl, "i2");
  const at = (i: number, d: number) => (tl.version === "A" ? c.islandTour + d : (w[i]?.start ?? c.islandTour + d) - 0.12);
  const preparing = Math.max(c.islandName + 1.3, at(0, 0));
  const waiting = Math.max(preparing + 0.7, at(1, 0.8));
  const controls = waiting + 0.6;
  const pairClick = Math.max(at(2, 1.6), controls + 0.6);
  const picker = pairClick + 0.08;
  const hoverPass = picker + 0.45;
  const pickClick = picker + 0.95;
  const close = pickClick + 0.12;
  const farewell = c.farewell + 0.1;
  return {
    name: c.islandName + 0.45, shine: islandShine(tl), preparing, waiting, controls, pairClick, picker, hoverPass, pickClick, close,
    exitHover: farewell - 0.55, exitClick: farewell - 0.12, farewell, collapse: farewell + 1.05,
  };
};
type Schedule = ReturnType<typeof islandSchedule>;

const faceAt = (s: Schedule, t: number): { face: Face; since: number; prev: Face; prevSince: number } => {
  const steps: [number, Face][] = [
    [s.name, "started"], [s.preparing, "preparing"], [s.waiting, "waiting"], [s.controls, "controls"],
    [s.picker, "picker"], [s.close, "controls"], [s.farewell, "farewell"],
  ];
  let i = 0;
  while (i + 1 < steps.length && t >= steps[i + 1][0]) i++;
  const p = Math.max(0, i - 1);
  return { face: steps[i][1], since: steps[i][0], prev: steps[p][1], prevSince: steps[p][0] };
};

export const Screen: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const demo = t >= c.demoIn - 0.05 && t < c.sprint2;
  const island = t >= c.islandName - 0.05 && t < c.tally + 0.3;
  if (!demo && !island) return null;
  return demo ? <Demo t={t} tl={tl} /> : <Island t={t} tl={tl} />;
};
/** When the two screen scenes are on, for the moving backdrop to step aside. */
export const screenScenes = (tl: Timeline): [number, number][] => [
  [tl.cues.demoIn - 0.05, tl.cues.sprint2],
  [tl.cues.islandName - 0.05, tl.cues.tally + 0.3],
];

// The monitor at rest fills the frame width, centred a little above the middle.
const REST: Camera = { cx: SW / 2, cy: SH / 2, z: 1080 / SW, ox: 540, oy: 800 };
const monitorRect = (cam: Camera): Rect => {
  const a = toCanvas(cam, 0, 0);
  return { x: a.x, y: a.y, w: SW * cam.z, h: SH * cam.z, r: 28 };
};

/** The overlay's behaviour for a moment of footage: Sintel's line on screen, and what the plate shows.
 *  The plate shows a line from LATENCY after it appears until CLEAR after it leaves; with nothing to
 *  show it hides (overlay-subtitle-surface.js), except for the first-run tip before any line. A
 *  language change clears the plate; only lines captured after it come back, in the new language. */
export const overlayAt = (sintel: number, since = -Infinity, altFrom = Infinity) => {
  const line = LINES.find((l) => sintel >= l.from && sintel < l.to);
  const eligible = LINES.filter((l) => l.from + LATENCY >= since);
  const shown = [...eligible].reverse().find((l) => sintel >= l.from + LATENCY && sintel < l.to + CLEAR);
  const crossed = shown && shown.from < altFrom && sintel >= altFrom; // cleared by the language change
  const visible = shown && !crossed ? shown : undefined;
  const started = eligible.some((l) => sintel >= l.from + LATENCY);
  const text = visible ? (visible.from >= altFrom ? visible.ja : visible.hans) : "";
  // Fade in on arrival, out on clear.
  let plate = 0;
  if (!started) plate = 1;
  else if (visible) plate = reveal(sintel, visible.from + LATENCY, visible.from + LATENCY + 0.15) * (1 - fade(sintel, visible.to + CLEAR - 0.12, visible.to + CLEAR));
  const fresh = visible ? reveal(sintel, visible.from + LATENCY, visible.from + LATENCY + 0.2) : 0;
  return { line, text, placeholder: !started, plate, fresh };
};

/** Footage, Sintel's subtitle, the capture frame and the plate, under a camera. */
const Desktop: React.FC<{
  t: number; cam: Camera; footage: number; since: number; plate: { x: number; y: number }; altFrom?: number; frameLit?: number; showOverlay: number; frameOn?: number;
  blur?: number; dim?: number; clip?: Rect; children?: React.ReactNode; exiting?: number; plateOn?: number;
}> = ({ cam, footage, since, plate, altFrom = Infinity, frameLit = 0, showOverlay, frameOn = 1, blur = 0, dim = 0, clip, children, exiting = 0, plateOn = 1 }) => {
  // Footage times are seconds into the clip; Sintel times add CLIP_START.
  const o = overlayAt(CLIP_START + footage, CLIP_START + since, CLIP_START + altFrom);
  const m = monitorRect(cam);
  const frame = clip ?? m;
  return (
    <div style={{ ...box(frame), overflow: "hidden", background: "#000", boxShadow: "0 40px 120px rgba(0,0,0,0.7), 0 0 0 10px #1a1d26, 0 0 0 12px rgba(255,255,255,0.16)", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: m.x - frame.x, top: m.y - frame.y, width: SW, height: SH, transformOrigin: "0 0", transform: `scale(${cam.z})` }}>
        <div style={{ position: "absolute", inset: 0, filter: `blur(${blur}px) brightness(${1 - dim})` }}>
          <div style={{ position: "absolute", left: 0, top: PICTURE.y, width: SW, height: PICTURE.h, overflow: "hidden" }}>
            {/* The picture plays the scene's own footage clock, the same one the subtitles and plate use. */}
            <Freeze frame={Math.max(0, Math.min(Math.round(footage * FPS), Math.round(SCREEN_CLIP * FPS) - 1))}>
              <OffthreadVideo src={staticFile("footage/sintel-tent.mp4")} muted style={{ width: SW, height: PICTURE.h }} />
            </Freeze>
          </div>
          {o.line && <SintelLine en={o.line.en} />}
        </div>
        {/* The overlay dims with the screen. */}
        <div style={{ position: "absolute", inset: 0, opacity: showOverlay * (1 - exiting), filter: dim ? `brightness(${1 - dim})` : undefined }}>
          <div
            style={{
              position: "absolute", left: REGION.x, top: REGION.y, width: REGION.w, height: REGION.h, boxSizing: "border-box", borderRadius: 8, opacity: frameOn,
              border: `2px solid rgba(232,238,247,${0.52 + 0.35 * frameLit})`, boxShadow: `inset 0 0 0 1px rgba(0,0,0,0.35), 0 0 ${24 * frameLit}px rgba(232,238,247,${0.5 * frameLit})`,
            }}
          />
          <Plate x={plate.x} y={plate.y + 6 * exiting} o={o} opacity={plateOn} />
          {children}
        </div>
      </div>
    </div>
  );
};

const SintelLine: React.FC<{ en: string[] }> = ({ en }) => (
  <div style={{ position: "absolute", left: 0, width: SW, top: REGION.y + REGION.h / 2 - en.length * 18, textAlign: "center", fontFamily: '"Segoe UI", Arial, sans-serif', fontWeight: 600, fontSize: 30, lineHeight: "36px", color: "#fff", textShadow: "0 0 3px #000, 0 2px 3px #000, 0 0 1px #000" }}>
    {en.map((l) => <div key={l}>{l}</div>)}
  </div>
);

const Plate: React.FC<{ x: number; y: number; o: ReturnType<typeof overlayAt>; opacity?: number }> = ({ x, y, o, opacity = 1 }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: REGION.w, height: PLATE_H, boxSizing: "border-box",
      // Just the translucent plate: on screen the app shows no outline around it.
      padding: "8px 20px 10px", background: C.plate, borderRadius: 10, textAlign: "center", overflow: "hidden", opacity: o.plate * opacity,
    }}
  >
    {o.placeholder ? (
      <div style={{ fontFamily: UI, fontSize: 16, lineHeight: "30px", color: C.text2, marginTop: 9 }}>小提示：拖动可移动字幕</div>
    ) : (
      <div style={{ fontFamily: UI, fontWeight: 500, fontSize: FONT, lineHeight: 1.4, color: "#fff", opacity: 0.4 + 0.6 * o.fresh, whiteSpace: "nowrap" }}>{o.text}</div>
    )}
  </div>
);

/** The same overlay at any size, for the backdrop: Sintel's line and the plate under it. */
export const OverlayLayer: React.FC<{ sintel: number; scale: number; left: number; top: number }> = ({ sintel, scale, left, top }) => {
  const o = overlayAt(sintel);
  return (
    <div style={{ position: "absolute", left, top, width: SW, height: SH, transformOrigin: "0 0", transform: `scale(${scale})` }}>
      {o.line && <SintelLine en={o.line.en} />}
      {!o.placeholder && <Plate x={PLATE_HOME.x} y={PLATE_HOME.y} o={o} />}
    </div>
  );
};
export const SCREEN = { SW, SH, PICTURE, CLIP_START, CLIP_LENGTH: SCREEN_CLIP };

const Demo: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const voice = tl.version !== "A";
  const d1 = words(tl, "d1");
  const d2 = words(tl, "d2");
  const grab = c.grab + 0.1;
  const still = voice ? d1[1]?.start ?? grab + 1.8 : grab + 1.8;
  const dbl = (voice ? d2[0]?.start : c.dblclick) ?? c.dblclick;
  const home = (voice ? d2[1]?.start : c.dblclick + 0.9) ?? dbl + 0.9;
  // The release tag opens into the screen.
  const open = glide(t, [c.demoIn, c.demoIn + 0.6], [0, 1]);
  const rest = monitorRect(REST);
  const clip = open < 1 ? mixRect(TAG, rest, open) : undefined;
  // Footage: "A dangerous quest for a lone hunter." is on the plate while it is dragged,
  // and "I've been alone…" arrives just before the double-click sends it home.
  const START = 15.9;
  const footage = START + (t - c.demoIn);
  // Plate: grabbed, dragged into the top letterbox bar, pinned; double-click glides it home.
  // (The app's glide is 180 ms; the film eases it over half a second so the eye can follow it.)
  const drag = glide(t, [grab + 0.35, grab + 1.35], [0, 1]);
  const back = interpolate(t, [home, home + 0.5], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const pinY = lerp(PLATE_HOME.y, PLATE_PIN.y, drag);
  const plate = { x: PLATE_HOME.x, y: lerp(pinY, PLATE_HOME.y, back) };
  // Cursor: in from the lower right, onto the plate, down with it, then up to the pinned plate for a double-click.
  const plateCentre = (y: number) => ({ x: PLATE_HOME.x + REGION.w * 0.62, y: y + PLATE_H * 0.55 });
  const a = plateCentre(PLATE_HOME.y);
  const b = plateCentre(PLATE_PIN.y);
  const cx = t < grab + 0.35 ? glide(t, [grab - 0.45, grab], [1150, a.x]) : a.x;
  const cy = t < grab + 0.35 ? glide(t, [grab - 0.45, grab], [690, a.y]) : lerp(a.y, b.y, drag) + (t > home ? (plate.y - PLATE_PIN.y) : 0);
  const pressed = (t > grab + 0.15 && t < grab + 1.45 ? 1 : 0) + bump(t, dbl, 0.12) + bump(t, dbl + 0.16, 0.12);
  // Dim when the developer "stops for the day", gone when the sprint resumes.
  const sleep = fade(t, c.rest + 0.2, c.rest + 1.0);
  const cam: Camera = { ...REST, z: REST.z * (1 - 0.03 * sleep) };
  const cursorOn = fade(t, grab - 0.6, grab - 0.4) * (1 - fade(t, home + 0.7, home + 1.0));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - fade(t, c.sprint2 - 0.3, c.sprint2 - 0.05) }}>
      <Desktop
        t={t} cam={cam} footage={footage} since={START} plate={plate} frameLit={bump(t, still, 0.7) + 0.6 * bump(t, still + 0.4, 0.6)}
        showOverlay={fade(t, c.demoIn + 0.35, c.demoIn + 0.6)} clip={clip} dim={0.6 * sleep} frameOn={1 - fade(t, c.rest + 0.2, c.rest + 1.6)}
      >
        {cursorOn > 0 && (
          <div style={{ opacity: cursorOn }}>
            <Cursor x={cx} y={cy} pressed={Math.min(1, pressed)} />
          </div>
        )}
      </Desktop>
    </div>
  );
};

const PICK = { w: 318, h: 362 };
const Island: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const s = islandSchedule(tl);
  const { face, since, prev, prevSince } = faceAt(s, t);
  const tgtAt = (time: number) => (time >= s.close ? "日语" : "简体中文");
  const tgt = tgtAt(t);
  const size = face === "picker" ? PICK : faceSize(face, tgt);
  const before = prev === "picker" ? PICK : faceSize(prev, tgtAt(prevSince));
  const u = islandSpring(t - since);
  const now: { w: number; h: number } = { w: lerp(before.w, size.w, u), h: lerp(before.h, size.h, u) };
  const collapse = interpolate(t, [s.collapse, s.collapse + 0.26], [0, 1], { ...clamp });
  const rect = islandRect(now);
  const anchor = { x: REGION.x + REGION.w - 22, y: REGION.y - 10 };
  // Camera: the whole screen first, then a push in onto the island while it is named (the
  // desktop racks out of focus); out to frame the island and the whole plate when the first line
  // arrives; up into the picker while it is open; back to island + plate for the Japanese line,
  // and it stays there through the exit.
  const pickerOpen = glide(t, [s.picker - 0.05, s.picker + 0.4], [0, 1]) * (1 - glide(t, [s.close - 0.05, s.close + 0.45], [0, 1]));
  const both = glide(t, [s.controls - 0.1, s.controls + 0.55], [0, 1]);
  const ctrl = islandRect(faceSize("controls", "简体中文"));
  const close = { cx: ctrl.x + ctrl.w / 2, cy: anchor.y - 21, z: 2.0 };
  // The picker fills the upper frame and the plate's bottom stays above the captions (film y 1240).
  const pick = { cx: anchor.x - PICK.w / 2, cy: PLATE_HOME.y + PLATE_H - (1240 - 760) / 1.75, z: 1.75 };
  const pair = { cx: REGION.x + REGION.w / 2 + 60, cy: (anchor.y - 42 + PLATE_HOME.y + PLATE_H) / 2, z: 1.4 };
  const mixCam = (a: typeof close, b: typeof close, k: number) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), z: lerp(a.z, b.z, k) });
  const wide = { cx: SW / 2, cy: SH / 2 + 20, z: 1080 / SW };
  const push = interpolate(t, [c.islandName + 0.3, s.shine + 0.1], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) });
  const view = mixCam(mixCam(mixCam(wide, close, push), pair, both), pick, pickerOpen);
  const cam: Camera = { ...view, ox: 540, oy: 760 };
  // The v0.14.0 tag becomes the island.
  const morph = glide(t, [c.islandName, c.islandName + 0.45], [0, 1]);
  const target = (() => {
    const p = toCanvas(cam, rect.x, rect.y);
    return { x: p.x, y: p.y, w: rect.w * cam.z, h: rect.h * cam.z, r: rect.r * cam.z };
  })();
  const shell = morph < 1 ? mixRect(TAG, target, morph) : target;
  const content = fade(t, c.islandName + 0.3, c.islandName + 0.5);
  // Footage holds its first frame until the first line is due when translation is running.
  const FOOT0 = s.controls - 2.7; // Sintel 135.0 "I'm searching for someone." + 0.7 s latency
  const footage = Math.max(0, t - FOOT0);
  const blur = lerp(lerp(1, 9, push), 2.5, both);
  const bg = fade(t, c.islandName + 0.1, c.islandName + 0.6);
  const flash = bump(t, s.close + 0.1, 0.9);
  const hoverExit = fade(t, s.exitHover, s.exitHover + 0.15) * (1 - fade(t, s.farewell - 0.05, s.farewell));
  const exiting = fade(t, s.farewell + 0.1, s.farewell + 0.5);
  const gone = 1 - fade(t, s.collapse + 0.1, s.collapse + 0.45);
  // Cursor, in overlay CSS px: onto the language pair, up into the picker (past 韩语 to 日语), then to exit.
  const ctrl2 = islandRect(faceSize("controls", "日语"));
  const pk = islandRect(PICK);
  const pts = {
    enter: { x: anchor.x + 40, y: anchor.y + 70 },
    pair: { x: ctrl.x + 7 + pairW("简体中文") / 2, y: ctrl.y + ctrl.h / 2 },
    ko: { x: pk.x + 244, y: pk.y + 172 },
    ja: { x: pk.x + 244, y: pk.y + 142 },
    exit: { x: ctrl2.x + ctrl2.w - 7 - BTN / 2, y: ctrl2.y + ctrl2.h / 2 },
  };
  const keys = [s.controls + 0.1, s.pairClick - 0.05, s.hoverPass, s.pickClick - 0.05, s.close + 0.5, s.exitClick - 0.05];
  const path = [pts.enter, pts.pair, pts.ko, pts.ja, pts.ja, pts.exit];
  const cur = { x: glide(t, keys, path.map((p) => p.x)), y: glide(t, keys, path.map((p) => p.y)) };
  const curOn = fade(t, s.controls, s.controls + 0.2) * (1 - fade(t, s.farewell + 0.2, s.farewell + 0.45));
  const press = Math.min(1, bump(t, s.pairClick, 0.16) + bump(t, s.pickClick, 0.16) + bump(t, s.exitClick, 0.16));
  const curCanvas = toCanvas(cam, cur.x, cur.y);
  const sweep = interpolate(t, [s.shine - 0.02, s.shine + 0.55], [-0.3, 1.3], { ...clamp, easing: Easing.bezier(0.3, 0, 0.3, 1) });
  const glow = bump(t, s.shine + 0.1, 1.1);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: gone }}>
      <div style={{ position: "absolute", inset: 0, opacity: bg }}>
        <Desktop
          t={t} cam={cam} footage={footage} since={0} plate={PLATE_HOME} altFrom={s.close - FOOT0} showOverlay={1}
          blur={blur} dim={0.35} exiting={exiting} plateOn={fade(t, s.controls - 0.1, s.controls)}
        />
      </div>
      {collapse < 1 && (
        <div
          style={{
            ...box(shell), background: C.ink, overflow: "hidden",
            boxShadow: `0 0 0 ${1 * cam.z}px rgba(255,255,255,0.11), 0 ${10 * cam.z}px ${28 * cam.z}px ${-8 * cam.z}px rgba(0,0,0,0.7), 0 0 ${48 * glow}px ${6 * glow}px rgba(182,167,223,${0.45 * glow})`,
            transform: `scale(${(1 - collapse) * (1 + 0.05 * bump(t, s.shine, 0.45))})`, transformOrigin: "100% 100%",
          }}
        >
          {sweep > -0.3 && sweep < 1.3 && (
            <div style={{ position: "absolute", inset: 0, zIndex: 2, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep * 100 - 16}%, rgba(246,245,250,0.42) ${sweep * 100}%, rgba(255,255,255,0) ${sweep * 100 + 16}%)` }} />
          )}
          {/* Like the app, the old face stays while the shape morphs and fades as the new one arrives. */}
          {t - since < 0.25 && prev !== face && (
            <div style={{ position: "absolute", right: 0, bottom: 0, width: before.w, height: before.h, transformOrigin: "100% 100%", transform: `scale(${cam.z})`, opacity: content * (1 - fade(t, since, since + 0.2)) }}>
              <FaceView face={prev} tgt={tgtAt(prevSince)} t={t} pick={prev === "picker" ? 1 : 0} spin={(t * 360) / 1.1} />
            </div>
          )}
          <div style={{ position: "absolute", right: 0, bottom: 0, width: size.w, height: size.h, transformOrigin: "100% 100%", transform: `scale(${cam.z})`, opacity: content * fade(t, since + 0.05, since + 0.22) }}>
            <FaceView
              face={face} tgt={tgt} t={t} flash={flash + 0.6 * bump(t, s.pairClick, 0.3)} hoverExit={hoverExit}
              pick={fade(t, s.pickClick, s.pickClick + 0.08)} hoverPass={fade(t, s.hoverPass - 0.1, s.hoverPass) * (1 - fade(t, s.hoverPass + 0.3, s.hoverPass + 0.4))} spin={(t * 360) / 1.1}
            />
          </div>
        </div>
      )}
      {curOn > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: curOn }}>
          <Cursor x={curCanvas.x} y={curCanvas.y} scale={0.62 * cam.z} pressed={press} />
        </div>
      )}
    </div>
  );
};

export const ISLAND_DOT = { x: 540, y: 760 };
void settle;
