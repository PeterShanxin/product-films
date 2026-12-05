import React from "react";
import prs from "../data/prs.json";
import type { Timeline } from "./clock";
import { MergeIcon } from "./Marks";
import { bump, C, CJK, fade, glide, MONO, reveal, SANS, settle, type Rect } from "./theme";

const ROW_H = 88;
const STRIDE = 102;
const BOTTOM = 1108;
export const TAG: Rect = { x: 170, y: 690, w: 740, h: 150, r: 75 };

// Merge times in the developer's time zone (UTC+8), as the montage clock.
const local = (iso: string) => {
  const d = new Date(Date.parse(iso) + 8 * 3600 * 1000);
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日 ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
};

const Feed: React.FC<{ t: number; ticks: number[]; first: number; dim: number }> = ({ t, ticks, first, dim }) => {
  const n = ticks.filter((x) => t >= x).length;
  const latest = n > 0 ? prs[n - 1] : null;
  const total = n;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.75 * dim, filter: `blur(${dim * 6}px)` }}>
      <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.text2, fontVariantNumeric: "tabular-nums" }}>
        {latest ? local(latest.mergedAt) : "12月2日 01:09"}
      </div>
      <div style={{ position: "absolute", top: 360, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 200, lineHeight: 1, color: C.text1, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + 0.06 * bump(t, ticks[n - 1] ?? -9, 0.25)})` }}>
        {total}
      </div>
      <div style={{ position: "absolute", top: 585, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 700, fontSize: 42, color: C.text3 }}>
        个 PR 已合并
      </div>
      {ticks.map((at, i) => {
        if (i < first || t < at - 0.02) return null;
        const slot = ticks.slice(i + 1).reduce((s, x) => s + glide(t, [x, x + 0.18], [0, 1]), 0);
        if (slot > 5) return null;
        const pr = prs[i];
        const enter = settle(t, at, 0, 1, 0.3);
        const ours = pr.number === 381;
        return (
          <div
            key={pr.number}
            style={{
              position: "absolute", left: 60, width: 960, height: ROW_H, top: BOTTOM - slot * STRIDE, borderRadius: 18, boxSizing: "border-box",
              background: C.gh, border: `${ours ? 4 : 2}px solid ${ours ? C.yellow : C.ghLine}`, display: "flex", alignItems: "center", gap: 20,
              padding: "0 28px", opacity: Math.min(enter, 1 - Math.max(0, slot - 4)), transform: `scale(${0.92 + 0.08 * enter})`,
              boxShadow: ours ? "0 0 40px rgba(255,216,74,0.35)" : "none",
            }}
          >
            <MergeIcon size={40} />
            <div style={{ flex: 1, minWidth: 0, fontFamily: MONO, fontSize: 28, color: C.ghText, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {pr.title}
            </div>
            <div style={{ fontFamily: SANS, fontSize: 28, color: C.ghMuted, fontVariantNumeric: "tabular-nums" }}>#{pr.number}</div>
          </div>
        );
      })}
    </div>
  );
};

/** GitHub release tag, stamped on the release cue. */
export const ReleaseTag: React.FC<{ t: number; at: number; name: string; out?: number }> = ({ t, at, name, out = 0 }) => {
  const p = settle(t, at, 0, 1, 0.45);
  if (p <= 0.001) return null;
  const ring = reveal(t, at, at + 0.6);
  return (
    <>
      <div
        style={{
          position: "absolute", left: 540, top: TAG.y + TAG.h / 2, width: TAG.w * (0.9 + 0.7 * ring), height: TAG.w * (0.9 + 0.7 * ring),
          transform: "translate(-50%, -50%)", borderRadius: "50%", border: `6px solid rgba(255,216,74,${0.5 * (1 - ring)})`,
        }}
      />
      <div
        style={{
          position: "absolute", left: TAG.x, top: TAG.y, width: TAG.w, height: TAG.h, borderRadius: TAG.r, boxSizing: "border-box",
          background: C.gh, border: `3px solid ${C.ghLine}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 28,
          transform: `scale(${1.5 - 0.5 * p})`, opacity: Math.min(1, p * 2) * (1 - out), boxShadow: "0 30px 90px rgba(0,0,0,0.6)",
        }}
      >
        <svg width="62" height="62" viewBox="0 0 24 24" fill="none" stroke={C.ghText} strokeWidth="2" strokeLinejoin="round">
          <path d="M3 4.5V11l9.5 9.5L20 13 10.5 3.5H4A1 1 0 0 0 3 4.5Z" />
          <circle cx="7.5" cy="8" r="1.6" fill={C.ghText} />
        </svg>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 84, color: C.ghText, fontVariantNumeric: "tabular-nums" }}>{name}</span>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: "#3fb950", border: "3px solid #238636", borderRadius: 999, padding: "4px 20px" }}>
          Latest
        </span>
      </div>
    </>
  );
};

export const Sprint: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const first = within(t, c.go, c.demoIn + 0.15);
  const second = within(t, c.sprint2 - 0.1, c.islandName + 0.2);
  if (!first && !second) return null;
  const ticks = tl.prTicks;
  if (first) {
    const enter = reveal(t, c.go + 0.5, c.go + 0.85);
    return (
      <div style={{ position: "absolute", inset: 0, opacity: enter, transform: `scale(${1.15 - 0.15 * enter})` }}>
        <Feed t={t} ticks={ticks.slice(0, tl.prSplit)} first={0} dim={fade(t, c.release13 - 0.05, c.release13 + 0.2)} />
        <ReleaseTag t={t} at={c.release13} name="v0.13.0" />
      </div>
    );
  }
  const enter = reveal(t, c.sprint2 - 0.1, c.sprint2 + 0.2);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: enter }}>
      <Feed t={t} ticks={ticks} first={tl.prSplit - 4} dim={fade(t, c.release14 - 0.05, c.release14 + 0.2)} />
      <ReleaseTag t={t} at={c.release14} name="v0.14.0" out={fade(t, c.islandName, c.islandName + 0.2)} />
    </div>
  );
};

const within = (t: number, a: number, b: number) => t >= a && t < b;
