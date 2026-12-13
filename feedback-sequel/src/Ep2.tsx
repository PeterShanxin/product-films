import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cat, type Line } from "./Cat";
import { Cursor, Z } from "./Cursor";
import { C, CJK, FontGate, KO, UI, bump, clamp, fade, glide, lerp, reveal } from "./theme";
import filmA from "./ep2A.json";
import filmB from "./ep2B.json";
import filmAS from "./ep2AS.json";
import filmBS from "./ep2BS.json";
import prs from "./prs.json";

// Episode 2, extended (Dec 13). Two cuts share every chapter: A opens on the K-drama, B on the PR tally.
// One clock (seconds) per cut from src/ep2A.json / ep2B.json, shared with the score (scripts/film.mjs).
type Voice = { start: number; end: number; env: number[] };
type Sub = { ko: string; zh: string; start: number; end: number };
type Span = { name: string; start: number; end: number };
type Film = { film: string; seconds: number; cues: Record<string, number>; ch: Span[]; subs: Sub[]; langs: { tag: string; name: string; text: string }[]; voices: Record<string, Voice>; lines: Line[] };
const FILMS = { A: filmA as unknown as Film, B: filmB as unknown as Film, AS: filmAS as unknown as Film, BS: filmBS as unknown as Film };
export type Cut = keyof typeof FILMS;
export const EP2_SECONDS = { A: FILMS.A.seconds, B: FILMS.B.seconds, AS: FILMS.AS.seconds, BS: FILMS.BS.seconds };
// The cut being drawn. Set at the top of every render of <Ep2>; each composition renders one cut.
let F: Film = FILMS.A;
let q: Record<string, number> = F.cues;
const PR = prs as unknown as { merged: number; saturday: number[]; feed: { n: number; title: string }[] };
const easeOut = (u: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
/** A chapter's presence: pops in on its first beat, and flies through the camera into the next one. */
const stage = (t: number, from: number, to: number) => {
  const inn = interpolate(t, [from - 0.06, from + 0.22], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const out = interpolate(t, [to - 0.14, to + 0.14], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return { on: t >= from - 0.06 && t < to + 0.14, style: { opacity: Math.min(1, inn * 1.6) * (1 - out), transform: `scale(${(0.86 + 0.14 * inn) * (1 + out * 1.6)})`, filter: out > 0 ? `blur(${out * 16}px)` : undefined } as React.CSSProperties };
};

const outline = "0 0 3px #000, 0 2px 2px #000, 0 0 14px rgba(0,0,0,0.8)";
const capOutline = "0 0 2px #000, 0 3px 0 rgba(0,0,0,0.85), 0 0 18px rgba(0,0,0,0.55)";
const back = (t: number, from: number, len: number, k = 1.9) => interpolate(t, [from, from + len], [0, 1], { ...clamp, easing: Easing.out(Easing.back(k)) });
const mulberry = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

// ───────────────────────── Rain: three depths of streaks, each drop on its own loop ─────────────────────────
const DROPS = (() => {
  const r = mulberry(7);
  return Array.from({ length: 420 }, () => ({ x: r(), ph: r(), z: r(), len: 0.6 + r() * 0.8 }));
})();
const Rain: React.FC<{ t: number; k: number; w?: number; h?: number }> = ({ t, k, w = 1920, h = 1080 }) => (k <= 0 ? null : (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, opacity: k }}>
    {DROPS.map((d, i) => {
      const near = d.z * d.z; // few near drops, many far ones
      const speed = 1.1 + near * 2.4; // screens per second
      const y = ((d.ph + t * speed) % 1.25) * (h + 300) - 300;
      const len = (34 + near * 150) * d.len;
      const x = d.x * (w + 240) - 60 - y * 0.11;
      return <line key={i} x1={x} y1={y} x2={x - len * 0.11} y2={y + len} stroke="#dbe6ff" strokeWidth={0.8 + near * 2.2} strokeLinecap="round" opacity={0.1 + near * 0.3} />;
    })}
  </svg>
));

// ───────────────────────── The drama on the cat's screen ─────────────────────────
const SUB_Y = 846;
const FR = { x: 330, y: SUB_Y - 56, w: 1260, h: 112 };
const lvlOf = (t: number) => {
  for (const v of Object.values(F.voices)) { const s = t - v.start; if (s >= 0 && s < v.env.length / 30) return v.env[Math.floor(s * 30)] ?? 0; }
  return 0;
};
// Smooth pseudo-random flicker in 0..1 (neon tubes, headlights through rain).
const flicker = (t: number, seed: number) => 0.5 + 0.22 * Math.sin(t * 7.3 + seed) + 0.16 * Math.sin(t * 17.9 + seed * 2.3) + 0.12 * Math.sin(t * 31.7 + seed * 5.1);
/** One shot of the drama: a slow push on a hand-held camera, lights that flicker and bloom, and (wide shot) a wet street whose reflections ripple. */
const Shot: React.FC<{ src: string; t: number; from: number; to: number; push: [number, number]; origin: string; shake?: number; wet?: boolean }> = ({ src, t, from, to, push, origin, shake = 0, wet }) => {
  const u = Math.max(0, Math.min(1, (t - from) / (to - from)));
  const s = push[0] + (push[1] - push[0]) * u + 0.012, l = lvlOf(t);
  const hx = 5 * Math.sin(t * 1.3) + 3 * Math.sin(t * 2.9 + 1) + shake * l * Math.sin(t * 73);
  const hy = 4 * Math.sin(t * 1.7 + 2) + 2 * Math.sin(t * 3.7) + shake * l * Math.cos(t * 61);
  const img: React.CSSProperties = { position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover" };
  const id = src.replace(/\W/g, "");
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${hx}px, ${hy}px) rotate(${0.12 * Math.sin(t * 1.1)}deg) scale(${s})`, transformOrigin: origin }}>
      <Img src={staticFile(`${src}.png`)} style={img} />
      {wet && (
        <>
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <filter id={`wet-${id}`} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.006 0.11" numOctaves={2} seed={3} result="n" />
              <feOffset in="n" dy={-((t * 46) % 400)} result="m" />
              <feDisplacementMap in="SourceGraphic" in2="m" scale={26} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>
          <Img src={staticFile(`${src}.png`)} style={{ ...img, filter: `url(#wet-${id})`, WebkitMaskImage: "radial-gradient(ellipse 30% 26% at 53% 86%, #000 55%, transparent 100%)", maskImage: "radial-gradient(ellipse 30% 26% at 53% 86%, #000 55%, transparent 100%)" }} />
        </>
      )}
      <Img src={staticFile(`${src}-lights.jpg`)} style={{ ...img, mixBlendMode: "screen", opacity: 0.2 + 0.5 * flicker(t, 1), filter: "blur(3px)" }} />
      <Img src={staticFile(`${src}-lights.jpg`)} style={{ ...img, mixBlendMode: "screen", opacity: 0.35 * flicker(t, 4), filter: "blur(26px)" }} />
    </div>
  );
};
const Controls: React.FC<{ t: number; k: number }> = ({ t, k }) => (k <= 0 ? null : (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150, opacity: k, background: "linear-gradient(transparent, rgba(0,0,0,0.75))" }}>
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 74, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.25)" }}>
      <div style={{ width: `${62 + t * 0.05}%`, height: "100%", borderRadius: 3, background: "#e8eef7" }} />
    </div>
    <div style={{ position: "absolute", left: 40, bottom: 22, display: "flex", alignItems: "center", gap: 26, fontFamily: UI, fontSize: 26, color: "#e8eef7" }}>
      <svg width={30} height={30} viewBox="0 0 24 24" fill="#e8eef7"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
      <span>0:41:{String(12 + Math.floor(t)).padStart(2, "0")} / 1:04:30</span>
      <span style={{ fontFamily: KO, color: "rgba(232,238,247,0.75)" }}>비 오는 밤 · 16화</span>
    </div>
  </div>
));
/** Meowcal Sub's frame and plate at 2×. The frame fades by itself 4 s after the pointer rests, as in the app. */
const Overlay: React.FC<{ t: number }> = ({ t }) => {
  const grow = glide(t, [q.drag, q.release], [0, 1]);
  if (grow <= 0.01) return null;
  const lit = bump(t, q.release, 0.6) + bump(t, q.glint, 0.9);
  const wake = fade(t, q.glint - 0.05, q.glint + 0.15); // the frame comes back when the line is pointed at again
  const frame = Math.max(1 - fade(t, q.release + 4.2, q.release + 4.8), wake);
  const li = F.langs.filter((_, j) => t >= q[`lg${j + 1}`]).length; // how many languages in
  const swapB = li > 0 ? bump(t, q[`lg${li}`], 0.22) : 0;
  const landed = F.subs.map((s, i) => (i === 0 ? Math.max(q.release + 0.25, s.start + 0.3) : s.start + 0.32));
  let i = -1; landed.forEach((at, j) => { if (t >= at) i = j; });
  const next = F.subs.findIndex((s, j) => j > i && t >= s.start);
  const plate = i >= 0 ? reveal(t, landed[0], landed[0] + 0.15) : 0;
  const fresh = i >= 0 ? (next >= 0 ? 0.45 : reveal(t, landed[i], landed[i] + 0.2)) : 0;
  const punch = i === 2 ? bump(t, landed[2], 0.5) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: FR.x, top: FR.y, width: FR.w * grow, height: FR.h * Math.min(1, grow * 1.15), boxSizing: "border-box", borderRadius: 8 * Z, opacity: frame, border: `${2 * Z}px solid rgba(232,238,247,${0.52 + 0.35 * lit})`, boxShadow: `inset 0 0 0 ${Z}px rgba(0,0,0,0.35), 0 0 ${24 * Z * lit}px rgba(232,238,247,${0.5 * lit})` }} />
      {plate > 0.01 && i >= 0 && (
        <div style={{ position: "absolute", left: FR.x, top: FR.y + FR.h + 10 * Z, width: FR.w, boxSizing: "border-box", padding: `${8 * Z}px ${20 * Z}px ${10 * Z}px`, background: C.plate, borderRadius: 10 * Z, textAlign: "center", opacity: plate, transform: `translateY(${(1 - plate) * 10}px) scale(${1 + 0.06 * punch + 0.05 * swapB})` }}>
          <div style={{ fontFamily: li > 0 ? PLATE : UI, fontWeight: 500, fontSize: 24 * Z, lineHeight: 1.4, color: li > 0 ? "#fff" : i === 2 && t >= landed[2] ? C.yellow : "#fff", opacity: li > 0 ? 1 - 0.5 * bump(t, q[`lg${li}`] - 0.03, 0.1) : 0.4 + 0.6 * fresh }}>{li > 0 ? F.langs[li - 1].text : F.subs[i].zh}</div>
        </div>
      )}
    </>
  );
};
const Drama: React.FC<{ t: number }> = ({ t }) => {
  if (t < q.dIn - 0.2) return null;
  const tf = Math.min(t, q.stop); // the picture freezes on the punchline
  const frz = glide(t, [q.stop, q.stop + 0.45], [0, 1]);
  // Out: the frozen frame keeps pushing in and dissolves into the backdrop on the next chapter's hit.
  const away = interpolate(t, [q.dramaOut - 0.22, q.dramaOut + 0.12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (away >= 1) return null;
  // In (cut B): the player opens out of the backdrop.
  const inn = q.dIn > 0 ? reveal(t, q.dIn - 0.12, q.dIn + 0.3) : 1;
  // Languages: the camera eases back from the chicken so the whole frame is there to read.
  const ease = glide(t, [q.glint - 0.2, q.glint + 0.5], [0, 1]);
  const sub = F.subs.find((x) => t >= x.start && t < x.end);
  const curOn = fade(t, q.drag - 0.7, q.drag - 0.5) * (1 - fade(t, q.release + 0.5, q.release + 0.8));
  const cx = t < q.drag ? glide(t, [q.drag - 0.6, q.drag - 0.05], [1250, FR.x]) : glide(t, [q.drag, q.release], [FR.x, FR.x + FR.w]);
  const cy = t < q.drag ? glide(t, [q.drag - 0.6, q.drag - 0.05], [560, FR.y]) : glide(t, [q.drag, q.release], [FR.y, FR.y + FR.h]);
  const ctl = fade(t, q.drag - 0.7, q.drag - 0.45) * (1 - fade(t, q.release + 0.9, q.release + 1.2));
  const ring = reveal(t, q.stop + 0.35, q.stop + 0.6) * (1 - ease);
  // A flash of far lightning on her loudest syllable of the last line.
  const flash = bump(t, q.w2 + 1.75, 0.5);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: (1 - away) * Math.min(1, inn * 1.5), filter: away > 0 ? `blur(${away * 26}px)` : undefined, transform: `scale(${(1 + away * 0.5) * (0.8 + 0.2 * inn)})`, borderRadius: (1 - inn) * 60 }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", filter: `saturate(${1 - 0.6 * frz}) brightness(${1 - 0.15 * frz - 0.2 * ease + 0.35 * flash})`, transform: `scale(${1 + 0.45 * frz - 0.33 * ease})`, transformOrigin: "1520px 800px" }}>
        {tf < q.shot2 && <Shot src="art/drama/woman" t={tf} from={q.dIn} to={q.shot2} push={[1.0, 1.08]} origin="62% 35%" shake={7} />}
        {tf >= q.shot2 && tf < q.shot3 && <Shot src="art/drama/man" t={tf} from={q.shot2} to={q.shot3} push={[1.04, 1.12]} origin="50% 70%" shake={2} />}
        {tf >= q.shot3 && <Shot wet src="art/drama/wide" t={tf} from={q.shot3} to={q.stop} push={[1.0, 1.06]} origin="70% 60%" shake={5} />}
        <Rain t={tf} k={1} />
        <AbsoluteFill style={{ background: "radial-gradient(1400px 900px at 50% 45%, transparent 55%, rgba(0,0,0,0.55))" }} />
        {ring > 0 && <div style={{ position: "absolute", left: 1520 - 95, top: 800 - 80, width: 190, height: 160, borderRadius: "50%", border: `5px solid ${C.yellow}`, opacity: ring, transform: `scale(${1.4 - 0.4 * ring})` }} />}
      </div>
      <Controls t={tf - q.dIn} k={ctl} />
      {sub && <div style={{ position: "absolute", left: 0, right: 0, top: SUB_Y - 40, textAlign: "center", opacity: fade(t, sub.start, sub.start + 0.06), fontFamily: KO, fontWeight: 700, fontSize: 58, lineHeight: "80px", color: "#fff", textShadow: outline }}>{sub.ko}</div>}
      <Overlay t={t} />
      <LangPill t={t} />
      {curOn > 0 && <div style={{ opacity: curOn }}><Cursor x={cx} y={cy} pressed={t > q.drag - 0.05 && t < q.release + 0.05 ? 1 : 0} /></div>}
    </div>
  );
};

// ───────────────────────── Backdrop after the drama: the same street, dark, still raining ─────────────────────────
const HITS = ["hook", "t2", "t3", "ep", "cnt", "ver1", "ver2", "wkn", "swap", "done", "ac1", "ac2", "ac3", "pick", "drop", "th1", "th2", "th3", "th4", "brand", "plus"];
const Backdrop: React.FC<{ t: number }> = ({ t }) => {
  const hits = HITS.reduce((a, n) => a + (q[n] === undefined ? 0 : bump(t, q[n], 0.45)), 0);
  const drift = (t % 40) * 5;
  const { width: w, height: h } = useVideoConfig();
  const iw = Math.max(2240, (h + 180) * 16 / 9);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.bg }}>
      <Img src={staticFile("art/drama/wide.png")} style={{ position: "absolute", left: (w - iw) / 2 + 100 - drift, top: -90, width: iw, height: h + 180, objectFit: "cover", filter: `blur(34px) brightness(${0.3 + 0.1 * hits}) saturate(1.25)` }} />
      <Rain t={t} k={0.35} w={w} h={h} />
      <AbsoluteFill style={{ background: "radial-gradient(1300px 800px at 50% 46%, transparent 40%, rgba(0,0,0,0.6))" }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── Title: three stamps and the episode sticker ─────────────────────────
const STAR_BTN = { x: 960, y: 330 }; // where the Star button sits
const Stamp: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const k = interpolate(t, [at - 0.03, at + 0.14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const settle = bump(t, at, 0.4);
  return <span style={{ display: "inline-block", opacity: Math.min(1, k * 3), transform: `scale(${2.1 - 1.1 * k + 0.05 * settle})`, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined }}>{children}</span>;
};
const TitleCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < q.hook - 0.05 || t > q.titleOut + 0.4) return null;
  // Hand-off: the whole title is pulled down into the next chapter.
  const go = interpolate(t, [q.titleOut - 0.16, q.titleOut + 0.14], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const s = reveal(t, q.ep - 0.02, q.ep + 0.2);
  const sb = bump(t, q.ep, 0.45);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: 1 - go, transform: `translateY(${lerp(0, STAR_BTN.y - 480, go)}px) scale(${1 - 0.82 * go})`, transformOrigin: "50% 180px", filter: go > 0 ? `blur(${go * 8}px)` : undefined }}>
      <div style={{ fontFamily: CJK, fontWeight: 900, fontSize: 150, lineHeight: 1.18, color: C.text1, textShadow: capOutline, letterSpacing: 2 }}>
        <Stamp t={t} at={q.hook}>挑战</Stamp><br />
        <Stamp t={t} at={q.t2}>全网最忙</Stamp><span style={{ display: "inline-block", width: 456 * reveal(t, q.t3 - 0.06, q.t3 + 0.1), whiteSpace: "nowrap", verticalAlign: "top" }}><Stamp t={t} at={q.t3}>开发者</Stamp></span>
      </div>
      <div style={{ display: "inline-block", marginTop: 34, padding: "8px 44px", borderRadius: 20, background: C.yellow, color: "#1a1400", fontFamily: CJK, fontWeight: 900, fontSize: 96, opacity: Math.min(1, s * 2.5), transform: `rotate(-4deg) scale(${1.9 - 0.9 * s + 0.06 * sb})`, boxShadow: `0 0 ${60 * sb}px rgba(255,216,74,${0.7 * sb})` }}>续集</div>
    </div>
  );
};

// ───────────────────────── Stars ─────────────────────────
const STAR_D = "M12 1.6l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2L12 18.1l-6.4 3.4 1.2-7.2L1.6 9.2l7.2-1z";
const Star: React.FC<{ x: number; y: number; size: number; rot?: number; sx?: number; sy?: number; glow?: number; opacity?: number; hollow?: number }> = ({ x, y, size, rot = 0, sx = 1, sy = 1, glow = 0, opacity = 1, hollow = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, overflow: "visible", opacity, transform: `rotate(${rot}deg) scale(${sx}, ${sy})`, filter: `drop-shadow(0 ${size * 0.05}px ${size * 0.08}px rgba(0,0,0,0.55)) drop-shadow(0 0 ${size * (0.1 + 0.5 * glow)}px rgba(255,200,60,${0.35 + 0.65 * glow}))` }}>
    <defs>
      <linearGradient id="gold" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#fff3b0" /><stop offset="0.45" stopColor="#ffd84a" /><stop offset="1" stopColor="#f0a000" /></linearGradient>
    </defs>
    {hollow > 0
      ? <path d={STAR_D} fill="rgba(255,216,74,0.06)" stroke={C.yellow} strokeWidth={1.1} strokeLinejoin="round" strokeDasharray="2.2 1.9" strokeDashoffset={hollow} />
      : <><path d={STAR_D} fill="url(#gold)" stroke="#ffe680" strokeWidth={0.5} strokeLinejoin="round" /><path d="M12 4.6l2.2 4.6 5 .7" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={0.7} strokeLinecap="round" /></>}
  </svg>
);
/** The repository's Star button as the owner sees it (starred), GitHub dark theme, drawn at k×. */
const StarButton: React.FC<{ count: number; tick: number; hot: boolean }> = ({ count, tick, hot }) => {
  const k = 3.2;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 14 * k, fontFamily: '"Inter", "Segoe UI", sans-serif' }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 * k, fontSize: 20 * k, fontWeight: 600, color: "#4493f8" }}>
        <svg width={18 * k} height={18 * k} viewBox="0 0 16 16" fill="#9198a1"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z" /></svg>
        Meowcal-Sub
      </div>
      <div style={{ display: "flex", alignItems: "center", height: 28 * k, borderRadius: 6 * k, background: "#212830", border: `${k}px solid #3d444d`, color: "#f0f6fc", fontSize: 12 * k, fontWeight: 500, boxShadow: hot ? `0 0 ${40}px rgba(255,216,74,0.35)` : undefined }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 * k, padding: `0 ${10 * k}px` }}>
          <svg width={16 * k} height={16 * k} viewBox="0 0 16 16" fill="#e3b341"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" /></svg>
          Starred
          <span style={{ minWidth: 20 * k, height: 20 * k, lineHeight: `${20 * k}px`, padding: `0 ${6 * k}px`, boxSizing: "border-box", borderRadius: 10 * k, background: "rgba(101,108,118,0.35)", textAlign: "center", fontWeight: 600, color: hot ? C.yellow : "#f0f6fc", transform: `scale(${1 + 0.35 * tick})`, display: "inline-block" }}>{count}</span>
        </div>
      </div>
    </div>
  );
};
const ROW_Y = 640;
const splitP = (t: number, i: number) => interpolate(t, [q[`split${i + 1}`] - 0.02, q[`split${i + 1}`] + 0.26], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
/** Where the eight stars are during the stars chapter: four originals (A), four that split off (B). */
const starRow = (t: number) => {
  const p = [0, 1, 2, 3].map((i) => splitP(t, i));
  const sum = p.reduce((a, b) => a + b, 0);
  const gap = lerp(230, 178, Math.min(1, sum / 4));
  const out: { x: number; y: number; isNew: boolean; i: number; p: number }[] = [];
  for (let i = 0; i < 4; i++) {
    const rank = i + p.slice(0, i).reduce((a, b) => a + b, 0);
    const x = (r: number) => 960 + (r - (3 + sum) / 2) * gap;
    out.push({ x: x(rank), y: ROW_Y, isNew: false, i, p: p[i] });
    out.push({ x: x(rank + p[i]), y: ROW_Y, isNew: true, i, p: p[i] });
  }
  return out;
};
const WIN_W = 620, WIN_H = (WIN_W * 500) / 680, WIN_Y = 496;
const WIN_X = (i: number) => 960 + (i - 1.5) * 325; // the four windows, overlapping like a hand of cards
const SEAT = { x: 150, y: 200 }; // where a window's star sits before it opens, window-relative
const NEW_X = (i: number) => WIN_X(i) - WIN_W / 2 + SEAT.x; // the four new stars
const NEW_Y = WIN_Y - WIN_H / 2 + SEAT.y;
const Stars: React.FC<{ t: number }> = ({ t }) => {
  const solo = q.th1 === undefined; // Shorts cuts: no themes chapter, the whole scene flies through on the brand hit
  const dropAt = solo ? q.brand : q.drop;
  if (t < q.star - 0.2 || t > (solo ? q.brand + 0.22 : q.th4 + 1)) return null;
  const inK = back(t, q.star - 0.1, 0.34, 1.6);
  // Leaving: the camera flies through the button on the drop; the four new stars stay.
  const thru = interpolate(t, [dropAt - 0.12, dropAt + 0.22], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const count = 4 + [0, 1, 2, 3].filter((i) => t >= q[`split${i + 1}`]).length;
  const tick = [0, 1, 2, 3].reduce((a, i) => a + bump(t, q[`split${i + 1}`], 0.3), 0);
  const popK = (i: number) => back(t, q.pop + i * 0.05, 0.4, 2.4);
  const row = starRow(t);
  const x2 = reveal(t, q.x2 - 0.02, q.x2 + 0.16), x2b = bump(t, q.x2, 0.45);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - thru, transform: `scale(${1 + thru * 2.4})`, transformOrigin: `${STAR_BTN.x}px ${STAR_BTN.y + 120}px`, filter: thru > 0 ? `blur(${thru * 18}px)` : undefined }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: STAR_BTN.y - 45, display: "flex", justifyContent: "center", opacity: Math.min(1, inK * 1.5), transform: `scale(${0.3 + 0.7 * inK})`, transformOrigin: "50% 50%" }}>
          <StarButton count={count} tick={tick} hot={count === 8} />
        </div>
        {x2 > 0 && <div style={{ position: "absolute", left: 1420, top: 210, padding: "2px 30px", borderRadius: 18, background: C.yellow, color: "#1a1400", fontFamily: '"Inter", sans-serif', fontWeight: 900, fontSize: 100, opacity: Math.min(1, x2 * 3), transform: `rotate(8deg) scale(${2 - x2 + 0.08 * x2b})`, boxShadow: `0 0 ${70 * x2b}px rgba(255,216,74,${0.8 * x2b})` }}>×2</div>}
        {row.filter((s) => !s.isNew).map((s) => {
          const k = popK(s.i);
          if (k <= 0) return null;
          const ant = bump(t, q[`split${s.i + 1}`] - 0.16, 0.16); // squash before it divides
          return <Star key={s.i} x={lerp(1168, s.x, k)} y={lerp(STAR_BTN.y + 3, s.y, k)} size={150} sx={(0.2 + 0.8 * k) * (1 + 0.28 * ant)} sy={(0.2 + 0.8 * k) * (1 - 0.2 * ant)} rot={(1 - k) * -140} glow={bump(t, q.pop + s.i * 0.05, 0.6) + 0.5 * bump(t, q[`split${s.i + 1}`], 0.4)} />;
        })}
      </div>
      {row.filter((s) => s.isNew).map((s) => {
        if (s.p <= 0 || (!solo && t >= q[`th${s.i + 1}`] + 0.02)) return null;
        // After the drop the new stars line up across the frame; each hops once as it is counted.
        const lane = solo ? 0 : interpolate(t, [q.drop - 0.05, q.drop + 0.45], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.3)) });
        const call = solo ? 1e9 : q.drop + 0.5 + s.i * 0.5;
        const hop = bump(t, call, 0.42);
        const load = solo ? 0 : interpolate(t, [q.th1 - 0.5 + s.i * 0.5 - 0.3, q.th1 + s.i * 0.5], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }); // winds up before it opens
        const size = lerp(150, 170, lane);
        return (
          <div key={s.i} style={{ position: "absolute", inset: 0, opacity: solo ? 1 - thru : 1 }}>
            {t < dropAt && <Burst x={s.x} y={s.y} t={t} at={q[`split${s.i + 1}`]} />}
            <Star x={lerp(s.x, NEW_X(s.i), lane)} y={lerp(s.y, NEW_Y, lane) - 70 * hop - 26 * load} size={size} sx={Math.min(1, 0.3 + s.p) * (1 - 0.12 * load)} sy={Math.min(1, 0.3 + s.p) * (1 + 0.14 * hop + 0.2 * load)} rot={lane < 1 ? 0 : 72 * hop + 360 * load * load} glow={0.5 * bump(t, q[`split${s.i + 1}`], 0.5) + 0.8 * hop + 0.9 * load} />
          </div>
        );
      })}
    </>
  );
};
/** Sparks thrown out when something lands. */
const Burst: React.FC<{ x: number; y: number; t: number; at: number; n?: number; r?: number; color?: string }> = ({ x, y, t, at, n = 10, r = 150, color = C.yellow }) => {
  const u = (t - at) / 0.5;
  if (u <= 0 || u >= 1) return null;
  const e = 1 - Math.pow(1 - u, 3);
  return (
    <svg width={r * 2.4} height={r * 2.4} viewBox={`${-r * 1.2} ${-r * 1.2} ${r * 2.4} ${r * 2.4}`} style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, overflow: "visible" }}>
      <circle r={r * 0.75 * e} fill="none" stroke={color} strokeWidth={6 * (1 - u)} opacity={0.8 * (1 - u)} />
      {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + at; const r0 = r * (0.35 + 0.65 * e), r1 = r0 + r * 0.22 * (1 - u); return <line key={i} x1={r0 * Math.cos(a)} y1={r0 * Math.sin(a)} x2={r1 * Math.cos(a)} y2={r1 * Math.sin(a)} stroke={color} strokeWidth={5 * (1 - u)} strokeLinecap="round" />; })}
    </svg>
  );
};

// ───────────────────────── Four themes: the released v0.15 Home, shot from the app's own frontend ─────────────────────────
const THEMES = ["midnight", "porcelain", "aurora", "cinema"] as const;
const CAPTION_INK = ["#f3f5fa", "#262931", "#f2f0ff", "#f7f0e3"];
const Win: React.FC<{ theme: number; w?: number }> = ({ theme, w = WIN_W }) => {
  const s = w / 680;
  return (
    <div style={{ width: w, height: w * 500 / 680, borderRadius: 9 * s * 1.6, overflow: "hidden", position: "relative", boxShadow: `0 ${30 * s}px ${80 * s}px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.14)` }}>
      <Img src={staticFile(`app/home-${THEMES[theme]}.png`)} style={{ width: "100%", height: "100%", display: "block" }} />
      {/* Windows caption buttons (the browser build has none). */}
      <svg width={84 * s} height={31 * s} viewBox="0 0 84 31" style={{ position: "absolute", right: 0, top: 0 }} fill="none" stroke={CAPTION_INK[theme]} strokeWidth={1} opacity={0.85}>
        <path d="M9 15.5h10" /><rect x="37" y="10.5" width="10" height="10" rx="1.5" /><path d="M65 10.5l10 10M75 10.5l-10 10" />
      </svg>
    </div>
  );
};
const Themes: React.FC<{ t: number }> = ({ t }) => {
  if (q.th1 === undefined || t < q.th1 - 0.05 || t > q.brand + 0.45) return null;
  const fan = interpolate(t, [q.fan - 0.04, q.fan + 0.4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
  const gather = interpolate(t, [q.gather - 0.3, q.gather], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const flips = [1, 2, 3, 4].filter((i) => t >= q[`flip${i}`]).length; // which theme is on top of the stack
  const toIcon = interpolate(t, [q.brand - 0.1, q.brand + 0.16], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const sweep = interpolate(t, [q.fan + 0.05, q.fan + 0.75], [-0.3, 1.3], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1700, perspectiveOrigin: "50% 45%" }}>
      {[0, 1, 2, 3].map((i) => {
        const at = q[`th${i + 1}`];
        const open = interpolate(t, [at - 0.02, at + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.7)) });
        if (open <= 0) return null;
        const hitB = bump(t, at, 0.5);
        const top = (flips + 3) % 4; // 3 (cinema) before the flips, then 0, 1, 2, 3
        const order = gather >= 1 ? ((i - top + 4) % 4) : 0; // 0 = on top
        const x = lerp(WIN_X(i), 960, gather), y = lerp(WIN_Y, 470, gather);
        const stack = gather * order;
        const flipB = gather >= 1 && order === 0 ? bump(t, q[`flip${Math.max(1, flips)}`], 0.12) : 0;
        const sc = (0.25 + 0.75 * open) * (1 + 0.05 * hitB) * lerp(1, 1.12, gather) * (1 - 0.035 * stack) * (1 + 0.05 * flipB) * lerp(1, 0.26, toIcon);
        const second = back(t, q.a7 + (i < 2 ? 0 : 0.46) + (i % 2) * 0.1, 0.36, 2.2); // the old stars arrive: everyone gets one
        const badge = 1 - gather;
        return (
          <div key={i} style={{ position: "absolute", left: x - WIN_W / 2, top: y - WIN_H / 2 + stack * -16, width: WIN_W, height: WIN_H, zIndex: gather >= 1 ? 10 - order : i + 1, opacity: (gather >= 1 && order > 0 ? 1 - toIcon : 1) * (1 - fade(t, q.brand + 0.1, q.brand + 0.2)), transform: `translateZ(${(i - 1.5) * 40 * fan * (1 - gather)}px) rotateY(${17 * fan * (1 - gather)}deg) rotateX(${2 * fan * (1 - gather)}deg) scale(${sc})`, transformOrigin: "50% 50%", clipPath: open < 1 ? `circle(${open * 110}% at 24% 44%)` : undefined, borderRadius: lerp(0, 120, toIcon) }}>
            <Win theme={i} />
            {/* a sheet of light across the row as it fans out */}
            <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: `linear-gradient(105deg, transparent ${(sweep - 0.18 + (1.5 - i) * 0.08) * 100}%, rgba(255,255,255,0.32) ${(sweep + (1.5 - i) * 0.08) * 100}%, transparent ${(sweep + 0.18 + (1.5 - i) * 0.08) * 100}%)`, mixBlendMode: "screen", pointerEvents: "none" }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: "#fff", opacity: 0.5 * bump(t, at, 0.22) }} />
            <div style={{ position: "absolute", left: 0, top: 0, opacity: badge }}>
              <Star x={lerp(SEAT.x, 58, open)} y={lerp(SEAT.y, -46, open)} size={lerp(170, 84, open)} rot={(1 - open) * -200} glow={0.6 * hitB} />
              {second > 0 && <Star x={142} y={lerp(-560, -46, second)} size={84} rot={(1 - second) * 220} glow={bump(t, q.a7 + (i < 2 ? 0 : 0.46) + (i % 2) * 0.1 + 0.3, 0.4)} />}
            </div>
          </div>
        );
      })}
      {[0, 1, 2, 3].map((i) => <Burst key={i} x={NEW_X(i)} y={NEW_Y} t={t} at={q[`th${i + 1}`]} n={16} r={300} color={["#b9c6dd", "#f7f6f2", "#ab9ff6", "#d8b375"][i]} />)}
    </div>
  );
};

// ───────────────────────── Brand ─────────────────────────
const Icon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 128 128">
    <defs>
      <linearGradient id="surface" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#292a35" /><stop offset="1" stopColor="#15161d" /></linearGradient>
      <linearGradient id="translation" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d2c8f5" /><stop offset="1" stopColor="#a393d0" /></linearGradient>
    </defs>
    <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#surface)" />
    <rect x="42" y="46" width="64" height="48" rx="11" fill="url(#translation)" />
    <rect x="22" y="30" width="72" height="50" rx="11" fill="#20212a" stroke="#f6f5fa" strokeWidth="5" />
    <rect x="36" y="45" width="43" height="5" rx="2.5" fill="#f6f5fa" />
    <rect x="36" y="58" width="28" height="5" rx="2.5" fill="#f6f5fa" />
  </svg>
);
const Brand: React.FC<{ t: number }> = ({ t }) => {
  if (t < q.brand - 0.12) return null;
  const k = interpolate(t, [q.brand - 0.1, q.brand + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const b = bump(t, q.brand, 0.6);
  const name = "Meowcal Sub · 妙影".split("");
  const nine = t >= q.nine - 0.1;
  const lift = glide(t, [q.nine - 0.35, q.nine + 0.05], [0, 1]);
  const sweep = interpolate(t, [q.brand + 0.5, q.brand + 1.3], [-0.4, 1.4], clamp);
  const wait = bump(t, q.fin, 0.9);
  return (
    <>
      <div style={{ position: "absolute", left: 960 - 130, top: lerp(330, 250, lift) - 130, width: 260, height: 260, opacity: Math.min(1, k * 2), transform: `scale(${0.4 + 0.6 * k + 0.04 * b})`, filter: `drop-shadow(0 24px 60px rgba(0,0,0,0.6)) drop-shadow(0 0 ${70 * b}px rgba(182,167,223,${0.8 * b}))` }}>
        <Icon size={260} />
        <div style={{ position: "absolute", inset: 8, borderRadius: 56, overflow: "hidden" }}><div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, transparent ${(sweep - 0.2) * 100}%, rgba(255,255,255,0.5) ${sweep * 100}%, transparent ${(sweep + 0.2) * 100}%)`, mixBlendMode: "screen" }} /></div>
      </div>
      <Burst x={960} y={330} t={t} at={q.brand} n={18} r={260} color={C.lavender} />
      <div style={{ position: "absolute", left: 0, right: 0, top: lerp(520, 440, lift), textAlign: "center", fontFamily: '"Inter", "Noto Sans SC", sans-serif', fontWeight: 800, fontSize: 92, color: C.text1, letterSpacing: 1, textShadow: capOutline, whiteSpace: "pre" }}>
        {name.map((ch, i) => { const u = back(t, q.brand + 0.12 + i * 0.022, 0.3, 2.2); return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, u * 2), transform: `translateY(${(1 - u) * 46}px)`, color: i >= name.length - 2 ? C.lavender : undefined }}>{ch}</span>; })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, fontFamily: '"Inter", "Noto Sans SC", sans-serif', fontWeight: 600, fontSize: 38, color: C.text2 }}>
        {CHANNELS.map(({ name: n, icon }, i) => {
          const at = q.live + i * 0.125, p = reveal(t, at, at + 0.35);
          return (
            <React.Fragment key={n}>
              {i > 0 && <span style={{ width: 2, height: 34, background: "#3a3f4c", opacity: p }} />}
              <span style={{ display: "inline-flex", alignItems: "center", gap: 14, opacity: p, transform: `translateY(${(1 - p) * 16}px) scale(${1 + 0.08 * bump(t, at, 0.4)})` }}>{icon}{n}</span>
            </React.Fragment>
          );
        })}
      </div>
      {nine && Array.from({ length: 9 }, (_, i) => {
        const u = back(t, q.nine - 0.06 + i * 0.03, 0.3, 2.4);
        const x = 960 + (i - 4) * 104, y = 640;
        return i < 8
          ? <Star key={i} x={x} y={y} size={84} sx={u} sy={u} rot={(1 - u) * -90} glow={0.4 * bump(t, q.nine + i * 0.03, 0.4)} opacity={Math.min(1, u * 2)} />
          : <Star key={i} x={x} y={y} size={84} sx={u * (1 + 0.16 * wait)} sy={u * (1 + 0.16 * wait)} hollow={1 + (t - q.nine) * 5} glow={wait} opacity={Math.min(1, u * 2)} />;
      })}
    </>
  );
};

// ───────────────────────── Languages (v0.16.0): the same line, target after target ─────────────────────────
// The overlay's stack plus the Windows faces for Devanagari, so every script on the plate renders as on a PC.
const PLATE = '"Segoe UI Variable Text", "Segoe UI", "Yu Gothic UI", "Microsoft JhengHei UI", "Nirmala UI", "Malgun Gothic", "Microsoft YaHei UI", sans-serif';
/** Source → target, above the capture frame; the target rolls as the plate changes. */
const LangPill: React.FC<{ t: number }> = ({ t }) => {
  const k = reveal(t, q.glint + 0.1, q.glint + 0.4);
  if (k <= 0) return null;
  const li = F.langs.filter((_, j) => t >= q[`lg${j + 1}`]).length;
  const roll = li > 0 ? interpolate(t, [q[`lg${li}`] - 0.02, q[`lg${li}`] + 0.12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 1;
  const name = li > 0 ? F.langs[li - 1].name : "中文";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: FR.y - 104, display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, height: 76, padding: "0 36px", borderRadius: 38, background: "rgba(14,15,20,0.86)", boxShadow: "0 0 0 2px rgba(255,255,255,0.12), 0 12px 40px rgba(0,0,0,0.5)", fontFamily: CJK, fontWeight: 700, fontSize: 40, color: C.text2 }}>
        <span>韩语</span>
        <svg width={40} height={24} viewBox="0 0 40 24" fill="none" stroke={C.text3} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h32M26 4l9 8-9 8" /></svg>
        <span style={{ display: "inline-block", minWidth: 200, textAlign: "left", overflow: "hidden", height: 60, lineHeight: "60px" }}>
          <span style={{ display: "inline-block", color: li > 0 ? C.yellow : C.text1, transform: `translateY(${(1 - roll) * 46}px)`, opacity: Math.min(1, roll * 1.5) }}>{name}</span>
        </span>
      </div>
    </div>
  );
};
const Sticker: React.FC<{ t: number; at: number; x: number; y: number; size: number; rot?: number; children: React.ReactNode }> = ({ t, at, x, y, size, rot = -4, children }) => {
  const s = reveal(t, at - 0.02, at + 0.2), b = bump(t, at, 0.45);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)" }}>
      <div style={{ padding: `${size * 0.08}px ${size * 0.42}px`, borderRadius: size * 0.2, background: C.yellow, color: "#1a1400", fontFamily: CJK, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", opacity: Math.min(1, s * 2.5), transform: `rotate(${rot}deg) scale(${1.9 - 0.9 * s + 0.06 * b})`, boxShadow: `0 0 ${60 * b}px rgba(255,216,74,${0.7 * b})` }}>{children}</div>
    </div>
  );
};
const LangStamp: React.FC<{ t: number }> = ({ t }) => {
  if (t < q.plus - 0.05 || t > q.dramaOut + 0.15) return null;
  const away = interpolate(t, [q.dramaOut - 0.3, q.dramaOut - 0.04], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - away, transform: `scale(${1 + away * 0.5})` }}><Sticker t={t} at={q.plus} x={960} y={400} size={132}>30+ 种语言</Sticker></div>;
};

// ───────────────────────── The tally: real merged PRs scroll by while the counter runs ─────────────────────────
const MERGED = "#a371f7";
const Tally: React.FC<{ t: number }> = ({ t }) => {
  const st = stage(t, q.tally, q.tallyOut);
  if (q.tally === undefined || !st.on) return null;
  const run = (t - q.tally) / (q.cnt - q.tally);
  const n = t >= q.cnt ? PR.merged : Math.round(PR.merged * easeOut(run) * 0.97);
  const landed = bump(t, q.cnt, 0.5);
  const ROW = 70, feed = PR.feed;
  const y = 4200 * easeOut(run) + 46 * Math.max(0, t - q.cnt);
  const first = Math.floor(y / ROW);
  const blur = t < q.cnt ? 5 * (1 - easeOut(run)) : 0;
  const ver = (i: number) => { const at = q[`ver${i + 1}`]; return { k: interpolate(t, [at - 0.03, at + 0.16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }), b: bump(t, at, 0.45) }; };
  return (
    <div style={{ position: "absolute", inset: 0, ...(q.tally === 0 && t < 0.5 ? {} : st.style) }}>
      <div style={{ position: "absolute", left: 250, top: 60, width: 1420, height: 960, overflow: "hidden", opacity: 0.42, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, WebkitMaskImage: "linear-gradient(transparent, #000 22%, #000 78%, transparent)", maskImage: "linear-gradient(transparent, #000 22%, #000 78%, transparent)" }}>
        {Array.from({ length: 16 }, (_, j) => {
          const idx = first + j, e = feed[((idx % feed.length) + feed.length) % feed.length];
          return (
            <div key={idx} style={{ position: "absolute", left: 0, top: 960 - (y - idx * ROW) - ROW, height: ROW, display: "flex", alignItems: "center", gap: 20, fontFamily: '"Inter", sans-serif', fontSize: 34, fontWeight: 500, color: C.text1, whiteSpace: "nowrap" }}>
              <svg width={32} height={32} viewBox="0 0 16 16" fill={MERGED}><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z" /></svg>
              <span style={{ color: C.text3, width: 96 }}>#{e.n}</span>
              <span>{e.title}</span>
            </div>
          );
        })}
      </div>
      <Sticker t={t} at={q.days} x={640} y={250} size={104} rot={-5}>8 天</Sticker>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 30, transform: `scale(${1 + 0.1 * landed})`, transformOrigin: "50% 60%" }}>
        <span style={{ fontFamily: '"Inter", sans-serif', fontWeight: 900, fontSize: 360, lineHeight: 1, letterSpacing: -8, color: t >= q.cnt ? C.yellow : C.text1, textShadow: capOutline, fontVariantNumeric: "tabular-nums", minWidth: 640, textAlign: "right", filter: `drop-shadow(0 0 ${70 * landed}px rgba(255,216,74,${0.8 * landed}))` }}>{n}</span>
        <span style={{ fontFamily: CJK, fontWeight: 900, fontSize: 124, color: C.text1, textShadow: capOutline }}>个 PR</span>
      </div>
      <Burst x={900} y={470} t={t} at={q.cnt} n={20} r={420} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 716, display: "flex", justifyContent: "center", gap: 44 }}>
        {["v0.15.0", "v0.16.0"].map((v, i) => { const { k, b } = ver(i); return (
          <div key={v} style={{ padding: "10px 46px", borderRadius: 26, background: "rgba(20,21,29,0.92)", border: `4px solid ${C.lavender}`, color: C.text1, fontFamily: '"Inter", sans-serif', fontWeight: 800, fontSize: 92, opacity: Math.min(1, k * 3), transform: `scale(${2.1 - 1.1 * k + 0.06 * b})`, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined, boxShadow: `0 0 ${60 * b}px rgba(182,167,223,${0.8 * b}), 0 18px 50px rgba(0,0,0,0.5)` }}>{v}</div>
        ); })}
      </div>
    </div>
  );
};

// ───────────────────────── The Saturday: every merge of Dec 12 (UTC+8) on a day-long line ─────────────────────────
const DAY = { x: 260, w: 1400, y: 800 };
const BINS = (() => { // 20-minute columns; a block per merged PR
  const seen: Record<number, number> = {};
  return [...PR.saturday].sort((a, b) => a - b).map((m) => { const bin = Math.floor(m / 20); const row = seen[bin] ?? 0; seen[bin] = row + 1; return { m, bin, row }; });
})();
const Weekend: React.FC<{ t: number }> = ({ t }) => {
  const st = stage(t, q.wk, q.wkOut);
  if (q.wk === undefined || !st.on) return null;
  const u = Math.max(0, Math.min(1, (t - q.sweep0) / (q.wkn - q.sweep0 - 0.04)));
  const now = u * 1440;
  const n = BINS.filter((b) => b.m <= now).length;
  const landed = bump(t, q.wkn, 0.5);
  const cw = DAY.w / 72, bs = 17;
  return (
    <div style={{ position: "absolute", inset: 0, ...st.style }}>
      <Sticker t={t} at={q.wk + 0.02} x={560} y={300} size={110} rot={-5}>周六</Sticker>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 26, paddingLeft: 330, transform: `scale(${1 + 0.1 * landed})`, transformOrigin: "60% 60%" }}>
        <span style={{ fontFamily: '"Inter", sans-serif', fontWeight: 900, fontSize: 300, lineHeight: 1, letterSpacing: -6, color: t >= q.wkn ? C.yellow : C.text1, textShadow: capOutline, fontVariantNumeric: "tabular-nums", minWidth: 360, textAlign: "right", filter: `drop-shadow(0 0 ${70 * landed}px rgba(255,216,74,${0.8 * landed}))` }}>{n}</span>
        <span style={{ fontFamily: CJK, fontWeight: 900, fontSize: 110, color: C.text1, textShadow: capOutline }}>个 PR</span>
      </div>
      <Burst x={1100} y={330} t={t} at={q.wkn} n={20} r={380} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <rect x={DAY.x} y={DAY.y} width={DAY.w} height={5} rx={2.5} fill="rgba(255,255,255,0.22)" />
        <rect x={DAY.x} y={DAY.y} width={DAY.w * u} height={5} rx={2.5} fill={C.accent} />
        {[0, 6, 12, 18, 24].map((h) => (
          <g key={h}>
            <rect x={DAY.x + (DAY.w * h) / 24 - 1.5} y={DAY.y + 12} width={3} height={14} fill="rgba(255,255,255,0.35)" />
            <text x={DAY.x + (DAY.w * h) / 24} y={DAY.y + 66} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={600} fontSize={32} fill={C.text3}>{h}:00</text>
          </g>
        ))}
        {BINS.map((b, i) => {
          if (b.m > now) return null;
          const born = q.sweep0 + (b.m / 1440) * (q.wkn - q.sweep0 - 0.04);
          const k = interpolate(t, [born, born + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const cx = Math.round(DAY.x + (b.bin + 0.5) * cw), cy = DAY.y - 18 - b.row * (bs + 5);
          return <rect key={i} x={cx - bs / 2} y={cy - bs / 2 + (1 - k) * 10} width={bs} height={bs} rx={5} fill={MERGED} opacity={k} />;
        })}
      </svg>
    </div>
  );
};

// ───────────────────────── Downloads (v0.16.0): the model falls back from Hugging Face to ModelScope ─────────────────────────
const Download: React.FC<{ t: number }> = ({ t }) => {
  const st = stage(t, q.dl, q.dlOut);
  if (q.dl === undefined || !st.on) return null;
  const W = 1280, H = 400, X = 960 - W / 2, Y = 300;
  const failed = t >= q.fail && t < q.swap;
  const p1 = 0.37 * easeOut((t - q.dl - 0.25) / (q.stall - q.dl - 0.25));
  const p2 = interpolate(t, [q.swap + 0.08, q.done], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const p = t >= q.swap ? p2 : p1;
  const shake = failed ? 14 * Math.sin((t - q.fail) * 60) * Math.max(0, 1 - (t - q.fail) / 0.35) : 0;
  const flip = interpolate(t, [q.swap - 0.12, q.swap + 0.14], [0, 1], clamp); // the source chip turns over
  const second = flip >= 0.5;
  const done = t >= q.done;
  const ink = failed ? C.red : second ? "#7ee2a8" : C.accent;
  const swapB = bump(t, q.swap, 0.5), doneB = bump(t, q.done, 0.5);
  return (
    <div style={{ position: "absolute", inset: 0, ...st.style }}>
      <div style={{ position: "absolute", left: X + shake, top: Y, width: W, height: H, boxSizing: "border-box", borderRadius: 44, background: "linear-gradient(160deg, #1d1f29, #12131a)", boxShadow: `0 0 0 2px rgba(255,255,255,0.1), 0 40px 110px rgba(0,0,0,0.6), 0 0 ${90 * (swapB + doneB)}px rgba(126,226,168,${0.5 * (swapB + doneB)})`, padding: "54px 70px", transform: `scale(${1 + 0.04 * swapB + 0.05 * doneB})` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: CJK, color: C.text1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke={C.lavender} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10.5l5 5 5-5M4.5 20h15" /></svg>
            <span style={{ fontWeight: 800, fontSize: 66 }}>翻译模型</span>
            <span style={{ fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: 44, color: C.text3, marginLeft: 8 }}>1.13 GB</span>
          </div>
          {done
            ? <svg width={84} height={84} viewBox="0 0 24 24" style={{ transform: `scale(${0.6 + 0.4 * reveal(t, q.done, q.done + 0.2) + 0.3 * doneB})` }}><circle cx="12" cy="12" r="11" fill="#7ee2a8" /><path d="M6.8 12.4l3.4 3.4 7-7.4" fill="none" stroke="#0f2a1b" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
            : <span style={{ fontFamily: '"Inter", sans-serif', fontWeight: 800, fontSize: 66, color: ink, fontVariantNumeric: "tabular-nums" }}>{Math.round(p * 100)}%</span>}
        </div>
        <div style={{ marginTop: 44, height: 26, borderRadius: 13, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 13, background: ink, boxShadow: `0 0 24px ${ink}` }} />
        </div>
        <div style={{ marginTop: 44, height: 84, perspective: 900 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 20, height: 84, padding: "0 34px", borderRadius: 42, background: failed ? "rgba(239,75,75,0.16)" : second ? "rgba(126,226,168,0.14)" : "rgba(255,255,255,0.07)", border: `3px solid ${failed ? C.red : second ? "#7ee2a8" : "rgba(255,255,255,0.16)"}`, fontFamily: '"Inter", "Noto Sans SC", sans-serif', fontWeight: 700, fontSize: 46, color: failed ? "#ff8d8d" : second ? "#b9f3d1" : C.text2, transform: `rotateX(${second ? (1 - flip) * 180 : flip * 180}deg)`, transformOrigin: "50% 50%" }}>
            {failed
              ? <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="#ff8d8d" strokeWidth={3} strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              : <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19" /></svg>}
            {second ? "国内镜像" : "huggingface.co"}
          </div>
        </div>
      </div>
      <Burst x={960} y={500} t={t} at={q.done} n={22} r={520} color="#7ee2a8" />
    </div>
  );
};

// ───────────────────────── Hardware (v0.15.0): Automatic tests what the PC has and picks one ─────────────────────────
const HW = ["CPU", "显卡", "NPU"];
const Accel: React.FC<{ t: number }> = ({ t }) => {
  if (q.acc === undefined) return null; // the Shorts cuts have no hardware chapter
  const st = stage(t, q.acc, q.accOut);
  if (!st.on) return null;
  const hops = [q.hop1, q.hop2, q.hop3, q.pick];
  const ORDERS = [0, 2, 0, 1]; // the selector tries each, then settles
  let sel = -1; hops.forEach((h, j) => { if (t >= h) sel = ORDERS[j]; });
  const picked = t >= q.pick;
  return (
    <div style={{ position: "absolute", inset: 0, ...st.style }}>
      {HW.map((name, i) => {
        const at = q[`ac${i + 1}`];
        const k = interpolate(t, [at - 0.03, at + 0.26], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.9)) });
        if (k <= 0) return null;
        const b = bump(t, at, 0.45);
        const on = sel === i, win = picked && i === 1, lose = picked && i !== 1;
        const test = interpolate(t, [at + 0.2, q.hop1 + i * 0.08], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
        const pb = win ? bump(t, q.pick, 0.6) : 0;
        const hopB = on && !picked ? bump(t, hops[[q.hop1, q.hop2, q.hop3].filter((h) => t >= h).length - 1] ?? 0, 0.2) : 0;
        return (
          <div key={name} style={{ position: "absolute", left: 960 + (i - 1) * 470 - 205, top: 310, width: 410, height: 400, boxSizing: "border-box", borderRadius: 48, background: "linear-gradient(160deg, #1d1f29, #12131a)", border: `5px solid ${win ? C.yellow : on ? C.accent : "rgba(255,255,255,0.1)"}`, opacity: Math.min(1, k * 2) * (lose ? 1 - 0.6 * reveal(t, q.pick, q.pick + 0.3) : 1), transform: `scale(${(0.4 + 0.6 * k) * (1 + 0.06 * b + 0.05 * hopB) * (win ? 1 + 0.12 * reveal(t, q.pick, q.pick + 0.25) + 0.08 * pb : lose ? 1 - 0.06 * reveal(t, q.pick, q.pick + 0.3) : 1)})`, boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 ${win ? 50 + 90 * pb : on ? 40 : 0}px ${win ? "rgba(255,216,74,0.6)" : "rgba(232,238,247,0.35)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 }}>
            <svg width={130} height={130} viewBox="0 0 24 24" fill="none" stroke={win ? C.yellow : C.lavender} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
              <rect x="6" y="6" width="12" height="12" rx="2.2" /><rect x="9.4" y="9.4" width="5.2" height="5.2" rx="1" fill={win ? C.yellow : C.lavender} stroke="none" />
              <path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3" />
            </svg>
            <div style={{ fontFamily: CJK, fontWeight: 900, fontSize: 68, color: win ? C.yellow : C.text1, whiteSpace: "nowrap" }}>{name}</div>
            <div style={{ width: 270, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}><div style={{ width: `${test * 100}%`, height: "100%", borderRadius: 7, background: win ? C.yellow : C.accent }} /></div>
          </div>
        );
      })}
      <Burst x={960} y={510} t={t} at={q.pick} n={20} r={420} />
    </div>
  );
};

const CHANNELS = [
  { name: "Windows", icon: <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="9.5" height="9.5" /><rect x="12.5" y="2" width="9.5" height="9.5" /><rect x="2" y="12.5" width="9.5" height="9.5" /><rect x="12.5" y="12.5" width="9.5" height="9.5" /></svg> },
  { name: "GitHub", icon: <svg width="38" height="38" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" /></svg> },
  { name: "Microsoft Store", icon: <svg width="38" height="38" viewBox="0 0 24 24" fill="none"><path d="M8 8V6.5a4 4 0 0 1 8 0V8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><rect x="3" y="8" width="18" height="13.5" rx="2.5" stroke="currentColor" strokeWidth="1.8" />{[[8.3, 11.3], [12.3, 11.3], [8.3, 15.3], [12.3, 15.3]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="3.4" height="3.4" fill="currentColor" />)}</svg> },
];

// ───────────────────────── Captions ─────────────────────────
const KEY = /(炸鸡|翻倍|八颗|四位用户|四套主题|一人一套|都有|免费开源|第九颗星|韩语字幕|30\+ 种语言|108 个 PR|8 天|两个新版本|周六|44 个|周末|更稳了|自己挑硬件|星星|韩剧|国内镜像|会是你吗)/;
const SKIP = ["a1"]; // the title card already says it
const OVER_DRAMA = ["k1", "l0", "l1", "l2"]; // over the drama, speech sits at the top, clear of the subtitles
const Captions: React.FC<{ t: number; vertical?: boolean }> = ({ t, vertical }) => {
  for (const l of F.lines) {
    if (SKIP.includes(l.id)) continue;
    const chunk = l.captions.find((c, i) => t >= c.start - 0.04 && t < (l.captions[i + 1]?.start ?? l.end + 0.35) - 0.02);
    if (!chunk) continue;
    const enter = reveal(t, chunk.start - 0.04, chunk.start + 0.14);
    const cat = l.role === "B";
    const top = vertical ? 1310 : OVER_DRAMA.includes(l.id) ? 96 : 884;
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
        {cat && <div style={{ width: 132, height: 132, flex: "none", margin: "-28px 0 -22px -16px" }}><Cat t={t} line={l} size={132} /></div>}
        <div style={{ fontFamily: CJK, fontWeight: 800, fontSize: 62, lineHeight: 1.25, color: cat ? "#e4dcff" : C.text1, textShadow: capOutline, opacity: enter, transform: `scale(${0.96 + 0.04 * enter})`, whiteSpace: "nowrap" }}>
          {chunk.text.replace(/[，。：、]$/, "").replace(/^(会是你吗)$/, "$1？").split(KEY).map((p, i) => (KEY.test(p) ? <span key={i} style={{ color: C.yellow }}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>))}
        </div>
      </div>
    );
  }
  return null;
};

// ───────────────────────── Vertical cut: the same stage, framed per chapter ─────────────────────────
const V_SCALE: Record<string, number> = { drama: 0.84, lang: 0.84, title: 0.98, tally: 0.86, b1: 0.86, weekend: 0.74, d1: 0.9, download: 0.82, accel: 0.76, stars: 0.74, themes: 0.66, brand: 1.0 };
const vScale = (t: number) => {
  let s = V_SCALE[F.ch[0].name];
  for (let i = 1; i < F.ch.length; i++) s = lerp(s, V_SCALE[F.ch[i].name], glide(t, [F.ch[i].start - 0.2, F.ch[i].start + 0.2], [0, 1]));
  return s;
};

export const Ep2: React.FC<{ cut?: Cut; vertical?: boolean; silent?: boolean }> = ({ cut = "A", vertical, silent }) => {
  F = FILMS[cut]; q = F.cues;
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const end = 1 - fade(t, F.seconds - 0.5, F.seconds - 0.05);
  const s = vertical ? vScale(t) : 1;
  const stageStyle: React.CSSProperties = vertical
    ? { position: "absolute", left: 540 - 960, top: 800 - 540, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "50% 50%" }
    : { position: "absolute", inset: 0 };
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <FontGate>
        <div style={{ position: "absolute", inset: 0, opacity: end }}>
          <Backdrop t={t} />
          <div style={stageStyle}>
            <Drama t={t} />
            <LangStamp t={t} />
            <TitleCard t={t} />
            <Tally t={t} />
            <Weekend t={t} />
            <Download t={t} />
            <Accel t={t} />
            <Stars t={t} />
            <Themes t={t} />
            <Brand t={t} />
            {!vertical && <Captions t={t} />}
          </div>
          {vertical && <Captions t={t} vertical />}
        </div>
      </FontGate>
      {!silent && <Html5Audio src={staticFile(`audio/ep2${cut}.wav`)} pauseWhenBuffering />}
    </AbsoluteFill>
  );
};
