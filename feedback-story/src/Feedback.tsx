import React from "react";
import adoption from "../data/adoption.json";
import { words, type Timeline } from "./clock";
import { Sticker } from "./Hook";
import { IssueIcon, Mark } from "./Marks";
import { bump, C, CJK, fade, glide, MONO, reveal, SANS, settle, type Rect, box, mixRect } from "./theme";

const DOT: Rect = { x: 540, y: 760, w: 0, h: 0, r: 0 };
const PILL: Rect = { x: 130, y: 380, w: 820, h: 124, r: 62 };
export const CARD: Rect = { x: 60, y: 440, w: 960, h: 690, r: 30 };

const BODY = [
  "I’d like to ",
  { mark: 0, text: "drag the translated subtitle overlay" },
  " to a more comfortable spot on the screen ",
  { mark: 1, text: "without changing the area selected for subtitle capture" },
  ".",
] as const;

/** Issue #371 as GitHub shows it (public text only: no reference id, no diagnostics link). */
export const IssueCard: React.FC<{ t: number; marks: [number, number]; closed?: number; content?: number }> = ({
  t, marks, closed = 0, content = 1,
}) => (
  <div style={{ position: "absolute", inset: 0, padding: "46px 48px", boxSizing: "border-box", opacity: content }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, lineHeight: 1.22, color: C.ghText }}>
      {adoption.feedback.title} <span style={{ fontWeight: 400, color: C.ghMuted }}>#371</span>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 28, fontFamily: SANS, fontSize: 30 }}>
      <div
        style={{
          display: "flex", alignItems: "center", gap: 10, padding: "8px 22px 8px 16px", borderRadius: 999, fontWeight: 600, color: "#fff",
          background: closed > 0.5 ? "#8957e5" : "#238636", transform: `scale(${1 + 0.12 * bump(t, Infinity)})`,
        }}
      >
        <IssueIcon size={30} color="#fff" closed={closed > 0.5} />
        {closed > 0.5 ? "Closed" : "Open"}
      </div>
      <div style={{ padding: "6px 18px", borderRadius: 999, border: "2px solid #7e6bc4", background: "rgba(126,107,196,0.22)", color: "#d6ccff", fontWeight: 600 }}>
        {adoption.feedback.label}
      </div>
    </div>
    <div style={{ height: 2, background: C.ghLine, margin: "34px 0 30px" }} />
    <div style={{ fontFamily: SANS, fontSize: 40, lineHeight: 1.5, color: C.ghText }}>
      {BODY.map((part, i) => {
        if (typeof part === "string") return <span key={i}>{part}</span>;
        const p = reveal(t, marks[part.mark], marks[part.mark] + 0.55);
        return (
          <span
            key={i}
            style={{
              backgroundImage: `linear-gradient(transparent 52%, rgba(255, 216, 74, 0.55) 52%, rgba(255, 216, 74, 0.55) 92%, transparent 92%)`,
              backgroundRepeat: "no-repeat", backgroundSize: `${p * 100}% 100%`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone",
              color: p > 0.2 ? "#fff" : C.ghText,
            }}
          >
            {part.text}
          </span>
        );
      })}
    </div>
    <div style={{ marginTop: 30, fontFamily: MONO, fontSize: 28, color: C.ghMuted }}>App version: {adoption.feedback.appVersion} · OS: Windows</div>
  </div>
);

export const Feedback: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  if (t < c.notify || t > c.go + 0.75) return null;
  const voice = tl.version !== "A";
  // The four stars gather into a dot; the dot opens into a notification, the notification into the issue.
  const open = glide(t, [c.notify + 0.25, c.notify + 0.65], [0, 1]);
  const expand = glide(t, [c.issueOpen, c.issueOpen + 0.55], [0, 1]);
  const rect = expand > 0 ? mixRect(PILL, CARD, expand) : mixRect(DOT, PILL, open);
  const f2 = words(tl, "f2");
  const c1 = words(tl, "c1b"); // 「真的有人在用」 gets the sticker
  const marks: [number, number] = voice
    ? [f2[0]?.start ?? c.issueRead, f2[1]?.start ?? c.issueRead + 1]
    : [c.happy + 0.1, c.happy + 1.2];
  const sticker = voice ? c1[0]?.start ?? c.happy : c.issueRead + 0.6;
  const hop = settle(t, sticker, 0, 1, 0.5) - settle(t, sticker + 0.25, 0, 1, 0.5);
  // On "challenge" the card steps back and the challenge takes the stage.
  const away = glide(t, [c.challenge, c.challenge + 0.5], [0, 1]);
  return (
    <>
      <div
        style={{
          ...box(rect), background: expand > 0.5 ? C.gh : "#141a24", border: `${expand > 0.5 ? 2 : 3}px solid ${expand > 0.5 ? C.ghLine : "rgba(182,167,223,0.55)"}`, overflow: "hidden",
          boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 ${50 * (1 - expand)}px rgba(182,167,223,0.35)`,
          transform: `translateY(${-34 * hop - 380 * away}px) scale(${1 - 0.55 * away})`, opacity: 1 - 0.65 * away,
          filter: `blur(${away * 4}px)`,
        }}
      >
        <div style={{ position: "absolute", left: 30, top: 26, display: "flex", alignItems: "center", gap: 22, opacity: open * (1 - fade(t, c.issueOpen, c.issueOpen + 0.25)) }}>
          <Mark size={72} />
          <span style={{ fontFamily: CJK, fontWeight: 800, fontSize: 44, color: C.text1 }}>收到 1 条新反馈</span>
          <span style={{ fontFamily: MONO, fontSize: 36, color: C.ghMuted }}>#371</span>
        </div>
        <IssueCard t={t} marks={marks} content={fade(t, c.issueOpen + 0.25, c.issueOpen + 0.55)} />
      </div>
      {away < 0.5 && <Sticker t={t} at={sticker} x={640} y={318} text="真·用户！" rotate={7} size={58} gone={c.challenge} />}
      <Challenge t={t} tl={tl} />
    </>
  );
};

type BigLine = { text: string; color: string; size: number };

/** Big type that slams in line by line from `first` over `span` seconds, optionally a stamp on `stampAt`,
 *  then flies through the camera from `exit`. */
export const BigType: React.FC<{
  t: number; lines: BigLine[]; first: number; span: number; exit: number;
  stamp?: { text: string; at: number }; top?: number;
}> = ({ t, lines, first, span, exit, stamp, top = 560 }) => {
  const through = glide(t, [exit, exit + 0.35], [0, 1]);
  if (t < first - 0.1 || through >= 1) return null;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 2.2 * through})`, opacity: 1 - through, filter: `blur(${through * 20}px)` }}>
      {lines.map((l, i) => {
        const p = settle(t, first + (i * span) / lines.length, 0, 1, 0.4);
        return (
          <div
            key={l.text}
            style={{
              position: "absolute", top: top + i * 190, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 900, fontSize: l.size,
              lineHeight: 1.1, color: l.color, letterSpacing: 4, opacity: Math.min(1, p * 1.5), transform: `scale(${1.6 - 0.6 * p})`,
              textShadow: "0 8px 0 rgba(0,0,0,0.55)",
            }}
          >
            {l.text}
          </div>
        );
      })}
      {stamp && (
        <div
          style={{
            position: "absolute", left: 540, top: top + lines.length * 190 + 30, transform: `translate(-50%, 0) rotate(-6deg) scale(${settle(t, stamp.at, 0, 1, 0.35)})`,
            padding: "12px 46px", background: C.yellow, color: "#111", borderRadius: 18, border: "6px solid #05060a", boxShadow: "8px 8px 0 #05060a",
            fontFamily: CJK, fontWeight: 900, fontSize: 96, whiteSpace: "nowrap",
          }}
        >
          {stamp.text}
        </div>
      )}
    </div>
  );
};

// 「刚好这几天有空，那就……开干！」: free days, not a challenge (that comes after, looking back).
const Challenge: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const spoken = words(tl, "c2");
  const first = tl.version === "A" ? c.challenge + 0.15 : spoken[0]?.start ?? c.challenge;
  return (
    <BigType
      t={t} first={first} span={Math.max(0.6, c.go - first - 0.6)} exit={c.go + 0.35} top={620}
      lines={[{ text: "刚好", color: C.text1, size: 170 }, { text: "这几天有空", color: C.yellow, size: 150 }]}
      stamp={{ text: "开干！", at: c.go }}
    />
  );
};
