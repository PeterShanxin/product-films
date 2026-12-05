import React from "react";
import { Easing, interpolate } from "remotion";
import adoption from "../data/adoption.json";
import { words, type Timeline } from "./clock";
import { EyeIcon, ForkIcon, RepoIcon, Star } from "./Marks";
import { bump, C, CJK, clamp, fade, glide, measure, reveal, SANS, settle } from "./theme";

const DAU = adoption.store.dailyActiveDevices.map(([, v]) => v as number);

/** 881 installer downloads, then eleven days of Store active devices. */
const Data: React.FC<{ t: number; out: number }> = ({ t, out }) => {
  const roll = interpolate(t, [0.15, 1.7], [0, adoption.githubInstallerDownloads.total], {
    ...clamp, easing: Easing.out(Easing.cubic),
  });
  const barW = 54;
  const gap = 20;
  const left = (1080 - (DAU.length * barW + (DAU.length - 1) * gap)) / 2;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `scale(${1 + 0.25 * out})`, filter: `blur(${16 * out}px)` }}>
      <div style={{ position: "absolute", top: 380, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 600, fontSize: 42, color: C.text3, opacity: reveal(t, 0, 0.3) }}>
        GitHub 安装包下载
      </div>
      <div style={{ position: "absolute", top: 430, width: 1080, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 12, transform: `scale(${1 + 0.05 * bump(t, 1.7, 0.45)})` }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 250, color: C.text1, fontVariantNumeric: "tabular-nums", letterSpacing: -6 }}>
          {Math.round(roll)}
        </span>
        <span style={{ fontFamily: CJK, fontWeight: 700, fontSize: 70, color: C.text2 }}>次</span>
      </div>
      <div style={{ position: "absolute", top: 860, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 600, fontSize: 42, color: C.text3, opacity: reveal(t, 1.0, 1.3) }}>
        微软商店 · 每天都有设备在用
      </div>
      {DAU.map((v, i) => {
        const at = 1.15 + i * 0.125;
        const h = settle(t, at, 0, (v / 5) * 210, 0.45);
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: left + i * (barW + gap), top: 1170 - h, width: barW, height: h, borderRadius: 12, background: C.lavender, opacity: h > 0.5 ? 1 : 0 }} />
            <div style={{ position: "absolute", left: left + i * (barW + gap), width: barW, top: 1170 - h - 46, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 32, color: C.text2, opacity: reveal(t, at + 0.1, at + 0.35) }}>
              {v}
            </div>
          </React.Fragment>
        );
      })}
      {[["11.22", left], ["12.02", left + (DAU.length - 1) * (barW + gap)]].map(([label, x]) => (
        <div key={label} style={{ position: "absolute", left: (x as number) - 30, width: barW + 60, top: 1190, textAlign: "center", fontFamily: SANS, fontSize: 28, color: C.text3, opacity: reveal(t, 2.3, 2.6) }}>
          {label}
        </div>
      ))}
    </div>
  );
};

// GitHub repository header, drawn in GitHub's dark theme at film scale.
const CARD = { x: 60, y: 600, w: 960, h: 290 };
const BTN_H = 72;
const BTN_FONT = 30;
type Btn = { label: string; count: string; icon: React.ReactNode };
const buttonWidth = (b: Btn) => 22 + 32 + 12 + measure(b.label, BTN_FONT, 600) + 16 + Math.max(40, measure(b.count, 28, 600) + 28) + 16;

/** `x` is the button's centre. */
export const StarButton: React.FC<{ x: number; y: number; count: string; lit?: number }> = ({ x, y, count, lit = 0 }) => {
  // The developer starred their own repo, so GitHub shows the starred state.
  const b: Btn = { label: "Starred", count, icon: <Star size={32} filled color={C.star} stroke={1.2} /> };
  return <Button b={b} x={x - buttonWidth(b) / 2} y={y} lit={lit} />;
};
export const starButtonWidth = (count = "4") =>
  buttonWidth({ label: "Starred", count, icon: null });

const Button: React.FC<{ b: Btn; x: number; y: number; lit?: number }> = ({ b, x, y, lit = 0 }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: buttonWidth(b), height: BTN_H, borderRadius: 14,
      background: "#212830", border: `2px solid ${lit ? C.star : "#3d444d"}`, display: "flex", alignItems: "center",
      padding: "0 16px 0 22px", gap: 12, boxSizing: "border-box", fontFamily: SANS, fontWeight: 600, fontSize: BTN_FONT, color: C.ghText,
    }}
  >
    {b.icon}
    <span>{b.label}</span>
    <span
      style={{
        marginLeft: 4, minWidth: 40, height: 40, padding: "0 14px", boxSizing: "border-box", borderRadius: 999, background: "#2f3741",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontVariantNumeric: "tabular-nums",
      }}
    >
      {b.count}
    </span>
  </div>
);

const buttons = (): Btn[] => [
  { label: "Watch", count: "0", icon: <EyeIcon size={32} /> },
  { label: "Fork", count: "0", icon: <ForkIcon size={32} /> },
  { label: "Starred", count: "4", icon: <Star size={32} filled color={C.star} stroke={1.2} /> },
];

/** Where the Star counter sits on the card at rest, for the camera push. */
const starCounter = () => {
  const bs = buttons();
  let x = CARD.x + 40;
  for (let i = 0; i < 2; i++) x += buttonWidth(bs[i]) + 18;
  const w = buttonWidth(bs[2]);
  return { cx: x + w - 16 - Math.max(40, measure("4", 28, 600) + 28) / 2, cy: CARD.y + 170 + BTN_H / 2 };
};

const Repo: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const enter = reveal(t, c.github, c.github + 0.45);
  const pushStart = Math.max(c.github + 0.9, c.starFour - 1.6);
  const push = interpolate(t, [pushStart, c.starFour], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.9, 0.6) });
  const { cx, cy } = starCounter();
  const scale = (0.9 + 0.1 * enter) * Math.exp(Math.log(12) * push);
  // The counter travels to the centre of the frame while the camera scales.
  const tx = (540 - cx) * push;
  const ty = (760 - cy) * push;
  const kick = bump(t, c.starFour, 0.5) + 2 * bump(t, c.saidFour, 0.4);
  const out = fade(t, c.selfStar - 0.05, c.selfStar + 0.25);
  const bs = buttons();
  let bx = CARD.x + 40;
  return (
    <div
      style={{
        position: "absolute", inset: 0, opacity: enter * (1 - out), filter: `blur(${(1 - enter) * 12 + out * 14}px)`,
        transformOrigin: `${cx}px ${cy}px`, transform: `translate(${tx}px, ${ty}px) scale(${scale * (1 + 0.03 * kick)})`,
      }}
    >
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 24, background: C.gh, border: `2px solid ${C.ghLine}` }} />
      <div style={{ position: "absolute", left: CARD.x + 40, top: CARD.y + 52, display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontSize: 40, color: C.ghText }}>
        <RepoIcon size={40} />
        <span style={{ color: "#4493f8" }}>PeterShanxin</span>
        <span style={{ color: C.ghMuted }}>/</span>
        <span style={{ color: "#4493f8", fontWeight: 700 }}>Meowcal-Sub</span>
        <span style={{ fontSize: 24, fontWeight: 600, color: C.ghMuted, border: `2px solid ${C.ghLine}`, borderRadius: 999, padding: "2px 14px" }}>Public</span>
      </div>
      {bs.map((b, i) => {
        const x = bx;
        bx += buttonWidth(b) + 18;
        return <Button key={b.label} b={b} x={x} y={CARD.y + 170} lit={i === 2 ? reveal(t, pushStart, pushStart + 0.4) : 0} />;
      })}
    </div>
  );
};

/** The four stars; the first (and oldest) one is the developer's own. */
const Stars: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const own = words(tl, "h4")[1]?.start ?? c.selfStar + 0.75;
  const split = c.selfStar;
  const gather = glide(t, [c.notify - 0.05, c.notify + 0.3], [0, 1]);
  const size = 170;
  const gap = 40;
  const left = (1080 - (4 * size + 3 * gap)) / 2;
  const droop = settle(t, c.shrug, 0, 1, 0.7);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {[0, 1, 2, 3].map((i) => {
        const at = split + i * 0.125;
        const pop = settle(t, at, 0, 1, 0.5);
        const mine = i === 0;
        const x0 = left + i * (size + gap) + size / 2;
        const x = x0 + (540 - x0) * gather;
        const y = 760 + (mine ? 22 * droop : 0) + (760 - 760) * gather;
        const s = pop * (1 - gather) * (mine ? 1 - 0.08 * droop : 1);
        if (s <= 0.001) return null;
        return (
          <div key={i} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${s}) rotate(${mine ? 14 * droop : 0}deg)` }}>
            <Star size={size} filled color={C.star} stroke={0.8} />
            {mine && (
              <div style={{ position: "absolute", inset: -26, borderRadius: "50%", border: `6px solid ${C.lavender}`, opacity: reveal(t, own, own + 0.2), transform: `scale(${0.8 + 0.2 * reveal(t, own, own + 0.3)})` }} />
            )}
          </div>
        );
      })}
      <Sticker t={t} at={own} x={left - 10} y={520} gone={c.notify} wobble={c.shrug} text="我自己点的" />
    </div>
  );
};

export const Sticker: React.FC<{ t: number; at: number; x: number; y: number; text: string; gone?: number; wobble?: number; rotate?: number; size?: number }> = ({
  t, at, x, y, text, gone = Infinity, wobble = -10, rotate = -7, size = 54,
}) => {
  const p = settle(t, at, 0, 1, 0.45);
  const out = fade(t, gone - 0.05, gone + 0.2);
  if (p <= 0.001 || out >= 1) return null;
  const w = Math.sin(Math.max(0, t - wobble) * 22) * Math.exp(-Math.max(0, t - wobble) * 5) * (t > wobble ? 6 : 0);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, padding: "10px 26px", background: C.yellow, color: "#111", borderRadius: 14,
        border: "5px solid #05060a", boxShadow: "6px 6px 0 #05060a", fontFamily: CJK, fontWeight: 900, fontSize: size,
        transform: `rotate(${rotate + w}deg) scale(${p})`, transformOrigin: "20% 80%", opacity: 1 - out, whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

export const Hook: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  if (t > c.notify + 0.6) return null;
  const out = fade(t, c.github - 0.05, c.github + 0.3);
  return (
    <>
      {out < 1 && <Data t={t} out={out} />}
      {t >= c.github - 0.1 && t < c.selfStar + 0.3 && <Repo t={t} tl={tl} />}
      {t >= c.starFour - 0.1 && <Stars t={t} tl={tl} />}
    </>
  );
};
