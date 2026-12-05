import React from "react";
import { words, type Timeline } from "./clock";
import { BigType, CARD, IssueCard } from "./Feedback";
import { StarButton, starButtonWidth } from "./Hook";
import { AppIcon, Channels } from "./Marks";
import { bump, C, CJK, fade, glide, mixRect, reveal, SANS, settle, box, type Rect } from "./theme";

const CHIPS = [
  { n: "3", unit: "天" },
  { n: "2", unit: "个版本" },
  { n: "31", unit: "个 PR" },
];

const Tally: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  // 「做完回头一看：」 comes first; each number lands on its own spoken chunk.
  const r1 = words(tl, "r1").slice(-3);
  const at = (i: number) => (tl.version === "A" ? c.tally + i * 0.6 : r1[i]?.start ?? c.tally + i * 0.8);
  // The numbers step back when the look-back question starts (cuts without it: when the
  // star callback starts).
  const r2 = tl.lines.find((l) => l.id === "r2");
  const step = c.brag ?? (r2?.start ?? c.stillFour - 1.5);
  const gather = glide(t, [step - 0.05, step + 0.35], [0, 1]);
  if (gather >= 1) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - gather, transform: `scale(${1 - 0.4 * gather})`, transformOrigin: "540px 760px" }}>
      {CHIPS.map((chip, i) => {
        const p = settle(t, at(i), 0, 1, 0.45);
        return (
          <div
            key={chip.n}
            style={{
              position: "absolute", top: 470 + i * 235, width: 1080, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 18,
              transform: `scale(${p})`, opacity: Math.min(1, p * 1.4),
            }}
          >
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 190, lineHeight: 1, color: i === 2 ? C.yellow : C.text1, fontVariantNumeric: "tabular-nums" }}>{chip.n}</span>
            <span style={{ fontFamily: CJK, fontWeight: 800, fontSize: 84, color: C.text2 }}>{chip.unit}</span>
          </div>
        );
      })}
    </div>
  );
};

// Looking back at the numbers: 「这战绩，能不能挑战一下全网最忙的独立开发者？」
const Brag: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const line = tl.lines.find((l) => l.id === "r1b");
  if (!line && c.brag === undefined) return null; // cuts A and C have no look-back line
  const r2 = tl.lines.find((l) => l.id === "r2");
  const first = (line?.captions[0]?.start ?? c.brag) + 0.05;
  const span = Math.max(0.9, ((line?.end ?? c.brag + 2.4) - first) * 0.75);
  return (
    <BigType
      t={t} first={first} span={span} exit={(r2?.start ?? c.stillFour - 1.5) - 0.05} top={600}
      lines={[
        { text: "挑战", color: C.text1, size: 170 },
        { text: "全网最忙的", color: C.yellow, size: 150 },
        { text: "独立开发者？", color: C.text1, size: 150 },
      ]}
    />
  );
};

// The Star button returns at 2.4× and its counter rolls like a slot machine, landing on 4 again.
const SCALE = 3.2;
const STAR_AT = { x: 540, y: 760 };
const Callback: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  const r2 = tl.lines.find((l) => l.id === "r2");
  const from = (r2?.start ?? c.stillFour - 1.5) + 0.15;
  const p = settle(t, from, 0, 1, 0.45);
  const toCard = glide(t, [c.thanks - 0.05, c.thanks + 0.45], [0, 1]);
  if (p <= 0.001 || toCard >= 1) return null;
  const rolling = t < c.stillFour;
  const digits = ["9", "27", "128", "5", "1k", "42", "7"];
  const shown = rolling ? digits[Math.floor((t - from) * 14) % digits.length] : "4";
  const wobble = t > c.fine ? Math.sin((t - c.fine) * 18) * Math.exp(-(t - c.fine) * 4) * 5 : 0;
  return (
    <div
      style={{
        position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${STAR_AT.x}px ${STAR_AT.y}px`,
        transform: `scale(${SCALE * p * (1 + 0.05 * bump(t, c.stillFour, 0.4)) * (1 - 0.6 * toCard)}) rotate(${wobble}deg)`,
        opacity: 1 - toCard, filter: rolling ? "blur(0.6px)" : "none",
      }}
    >
      <StarButton x={STAR_AT.x} y={STAR_AT.y - 36} count={shown} lit={rolling ? 0 : 1} />
    </div>
  );
};

const PLATE: Rect = { x: 110, y: 690, w: 860, h: 130, r: 20 };
const INPUT: Rect = { x: 90, y: 660, w: 900, h: 190, r: 28 };
// The mark's front card (mark.svg: x 22, y 30, 72 × 50, rx 11 in 128) at the scale the mark lands with.
const MARK = { x: 390, y: 560, size: 300, land: 0.86 };
const MARK_FRONT: Rect = (() => {
  const u = MARK.size / 128;
  const cx = MARK.x + MARK.size / 2;
  const cy = MARK.y + MARK.size / 2;
  const k = MARK.land;
  return { x: cx + (MARK.x + 22 * u - cx) * k, y: cy + (MARK.y + 30 * u - cy) * k, w: 72 * u * k, h: 50 * u * k, r: 11 * u * k };
})();

/** Thanks: the closed issue, its sentence on a subtitle plate, the next feedback box, then the brand. */
const Thanks: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  if (t < c.thanks - 0.1) return null;
  const toPlate = glide(t, [c.better - 0.05, c.better + 0.5], [0, 1]);
  const toInput = glide(t, [c.next - 0.05, c.next + 0.45], [0, 1]);
  const toMark = glide(t, [c.brand - 0.05, c.brand + 0.35], [0, 1]);
  const enter = glide(t, [c.thanks - 0.05, c.thanks + 0.45], [0, 1]);
  const sw = starButtonWidth();
  const star: Rect = { x: STAR_AT.x - sw / 2, y: STAR_AT.y - 36, w: sw, h: 72, r: 14 };
  let rect = mixRect(star, CARD, enter);
  if (toPlate > 0) rect = mixRect(CARD, PLATE, toPlate);
  if (toInput > 0) rect = mixRect(PLATE, INPUT, toInput);
  if (toMark > 0) rect = mixRect(INPUT, MARK_FRONT, toMark);
  const drift = glide(t, [c.better + 0.8, c.better + 1.6], [0, 1]) * (1 - toInput);
  const caret = Math.floor(t * 2) % 2 === 0;
  return (
    <>
      {t < c.brand + 0.5 && (
        <div
          style={{
            ...box(rect), overflow: "hidden", boxSizing: "border-box",
            background: toInput > 0.5 ? "#0e1118" : toPlate > 0.5 ? C.plate : C.gh,
            border: `2px solid ${toInput > 0.5 ? C.lineControl : toPlate > 0.5 ? "transparent" : C.ghLine}`, transform: `translateY(${-90 * drift}px)`,
            opacity: 1 - fade(t, c.brand + 0.3, c.brand + 0.5),
            boxShadow: `0 0 ${60 * reveal(t, c.thanks + 0.3, c.thanks + 1.2)}px rgba(255, 216, 74, 0.18)`,
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.h, opacity: enter * (1 - fade(t, c.better - 0.05, c.better + 0.2)) }}>
            <IssueCard t={t} marks={[-10, -10]} closed={1} />
          </div>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CJK, fontWeight: 600, fontSize: 52, color: "#fff", opacity: fade(t, c.better + 0.25, c.better + 0.5) * (1 - fade(t, c.next - 0.05, c.next + 0.15)), whiteSpace: "nowrap" }}>
            把翻译字幕，拖到舒服的位置
          </div>
          <div style={{ position: "absolute", left: 44, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: CJK, fontSize: 56, color: C.text3, opacity: fade(t, c.next + 0.25, c.next + 0.5) * (1 - toMark) }}>
            下一个功能……
            <span style={{ display: "inline-block", width: 4, height: 64, marginLeft: 10, background: C.text1, opacity: caret ? 1 : 0 }} />
          </div>
        </div>
      )}
      <Brand t={t} tl={tl} />
    </>
  );
};

const Brand: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const c = tl.cues;
  // The mark lands as the box reaches its front card, then the back card grows out ("duang").
  const m = t < c.brand + 0.25 ? 0 : settle(t, c.brand + 0.3, 0.86, 1, 0.55);
  if (m <= 0.001) return null;
  // Then the app's rounded tile grows out from behind it, as on the real icon.
  const tile = t < c.brand + 0.4 ? 0 : Math.max(0, settle(t, c.brand + 0.45, 0, 1, 0.5));
  const name = reveal(t, c.brand + 0.55, c.brand + 0.95);
  const shine = glide(t, [c.brand + 0.7, c.brand + 1.3], [-0.3, 1.3]);
  const where = reveal(t, c.channels, c.channels + 0.35);
  return (
    <>
      <div
        style={{
          position: "absolute", left: 540 - 150, top: 560, width: 300, height: 300, transform: `scale(${m})`, opacity: fade(t, c.brand + 0.25, c.brand + 0.4),
          filter: `drop-shadow(0 24px 48px rgba(0,0,0,${0.55 * tile})) drop-shadow(0 0 ${36 * tile}px rgba(182,167,223,${0.16 * tile}))`,
        }}
      >
        <AppIcon size={300} tile={tile} />
      </div>
      <div
        style={{
          position: "absolute", top: 900, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 800, fontSize: 86, letterSpacing: 2,
          opacity: name, transform: `scale(${0.94 + 0.06 * name + 0.04 * bump(t, c.brand + 1.3, 0.4)})`,
          backgroundImage: `linear-gradient(100deg, ${C.ivory} ${shine * 100 - 12}%, #fff8d9 ${shine * 100}%, ${C.ivory} ${shine * 100 + 12}%)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
        }}
      >
        Meowcal Sub · 妙影
      </div>
      {where > 0 && (
        <>
          <div style={{ position: "absolute", top: 1065, width: 1080, textAlign: "center", fontFamily: CJK, fontSize: 38, fontWeight: 600, letterSpacing: 8, color: C.lavender, opacity: where }}>
            现已登陆
          </div>
          <div style={{ position: "absolute", top: 1135, width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, fontFamily: SANS, fontWeight: 600, fontSize: 36, color: C.text2 }}>
            {Channels.map(({ name: n, icon }, i) => {
              const at = c.channels + 0.15 + i * 0.125;
              const p = reveal(t, at, at + 0.35);
              return (
                <React.Fragment key={n}>
                  {i > 0 && <span style={{ width: 2, height: 32, background: "#3a3f4c", opacity: p }} />}
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 12, opacity: p, transform: `translateY(${(1 - p) * 16}px) scale(${1 + 0.08 * bump(t, at, 0.4)})` }}>
                    {icon}
                    {n}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        </>
      )}
    </>
  );
};

export const Finale: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  if (t < tl.cues.tally - 0.2) return null;
  return (
    <>
      <Tally t={t} tl={tl} />
      <Brag t={t} tl={tl} />
      <Callback t={t} tl={tl} />
      <Thanks t={t} tl={tl} />
    </>
  );
};
