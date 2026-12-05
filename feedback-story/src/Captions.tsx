import React from "react";
import type { Timeline } from "./clock";
import { Cat } from "./Cat";
import { C, CJK, fade, measure, reveal } from "./theme";

// Words that carry the joke or the news get the sticker yellow.
const KEY = /(还是 ?4|四|4 颗|自己点的|最忙|开始|v0\.1[34]|翻译岛|小药丸|31 个 PR|并没有|谢谢你|你来提|发布|真的有人在用|真实的用户反馈|提了建议|开干|回头一看|两周前)/;

const Highlighted: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(KEY).map((part, i) =>
      KEY.test(part) ? <span key={i} style={{ color: C.yellow }}>{part}</span> : <React.Fragment key={i}>{part}</React.Fragment>,
    )}
  </>
);

const outline = "0 0 2px #000, 0 3px 0 rgba(0,0,0,0.85), 0 0 18px rgba(0,0,0,0.55)";

/** B and C: the spoken phrase, one chunk at a time. A: the line itself, larger. */
const SHOWN_BY_PICTURE = new Set(["c2", "r1b"]);
/** Chunks the picture already shows as big numbers (r1: 3 天，2 个版本，31 个 PR). */
const NUMBERS_ON_SCREEN = (id: string, text: string) => id === "r1" && /\d/.test(text);

export const Captions: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  if (tl.version === "A") {
    const current = tl.lines.find((l) => t >= l.start - 0.05 && t < l.end + 0.15);
    if (!current || SHOWN_BY_PICTURE.has(current.id)) return null;
    const chars = [...current.text].length;
    const size = Math.max(64, Math.min(84, (84 * (900 - chars)) / measure(current.text, 84, 900, CJK)));
    const enter = reveal(t, current.start - 0.05, current.start + 0.25);
    const leave = fade(t, current.end - 0.05, current.end + 0.15);
    return (
      <div
        style={{
          position: "absolute", left: 70, right: 70, top: 1250, textAlign: "center",
          fontFamily: CJK, fontWeight: 900, fontSize: size, lineHeight: 1.25, color: C.text1,
          textShadow: outline, letterSpacing: 1,
          opacity: enter * (1 - leave),
          transform: `scale(${0.94 + 0.06 * enter})`,
          filter: `blur(${(1 - enter) * 8 + leave * 6}px)`,
        }}
      >
        <Highlighted text={current.text} />
      </div>
    );
  }
  for (const l of tl.lines) {
    if (SHOWN_BY_PICTURE.has(l.id)) continue;
    const chunk = l.captions.find((c, i) => t >= c.start - 0.04 && t < (l.captions[i + 1]?.start ?? l.end + 0.2) - 0.02);
    if (chunk && NUMBERS_ON_SCREEN(l.id, chunk.text)) return null;
    if (!chunk) continue;
    const enter = reveal(t, chunk.start - 0.04, chunk.start + 0.14);
    const cat = l.role === "B";
    return (
      <div
        style={{
          position: "absolute", left: 60, right: 60, top: 1290, display: "flex", justifyContent: "center",
          alignItems: "center", gap: 18,
        }}
      >
        {cat && (
          <div style={{ width: 148, height: 148, flex: "none", margin: "-34px 0 -26px -20px" }}>
            <Cat t={t} line={l} size={148} />
          </div>
        )}
        <div
          style={{
            fontFamily: CJK, fontWeight: 800, fontSize: 62, lineHeight: 1.25, textAlign: "center",
            color: cat ? "#e4dcff" : C.text1, textShadow: outline,
            opacity: enter, transform: `scale(${0.96 + 0.04 * enter})`,
          }}
        >
          <Highlighted text={chunk.text} />
        </div>
      </div>
    );
  }
  return null;
};
