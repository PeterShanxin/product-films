import React from "react";
import { ease, mix, sp, tween } from "../../launch-15s/src/film/motion";
import { measure } from "../../launch-15s/src/film/text";
import { fontFor } from "../../launch-15s/src/film/theme";
import { C, FONT_TEXT as BASE_FONT, T, type Layout } from "../../launch-15s-v2/src/film/base";
import { COPY, LANG } from "./locale";

const FONT_TEXT = fontFor(LANG, BASE_FONT);

// The selector's hint bar (selector.html, selector.css): the draw hint, then
// the confirm hint once a box exists. Enter confirms and the selector closes.
const DRAW = COPY.draw;
const CONFIRM = COPY.confirm;

function metrics(L: Layout) {
  const em = 14 * L.k;
  return { em, height: 2.75 * em, pad: 1.1 * em, icon: 1.23 * em, gap: 0.6 * em, font: `400 ${em}px ${FONT_TEXT}`, kbd: `500 ${0.86 * em}px ${FONT_TEXT}` };
}

export const Hint: React.FC<{ f: number; L: Layout }> = ({ f, L }) => {
  const { hintIn, release, confirm } = T.hook;
  if (f < hintIn || f > confirm + 14) return null;
  const m = metrics(L);
  const kbdWidth = measure("Enter", m.kbd) + m.em;
  const drawWidth = m.pad * 2 + m.icon + m.gap + measure(DRAW, m.font);
  const confirmWidth = m.pad * 2 + kbdWidth + m.gap + measure(CONFIRM, m.font);
  const morph = sp(f, release, { damping: 19, stiffness: 260 });
  const width = mix(drawWidth, confirmWidth, morph);
  const swap = tween(f, [release, release + 5], [0, 1], ease.outSoft);
  const enter = sp(f, hintIn, { damping: 15, stiffness: 200 });
  const exit = tween(f, [confirm + 2, confirm + 12], [0, 1], ease.in);
  // The key dips as it is pressed.
  const pressed = Math.sin(tween(f, [confirm - 3, confirm + 5], [0, 1], ease.linear) * Math.PI);
  const row: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: m.gap,
    whiteSpace: "pre",
    font: m.font,
    color: C.text1,
  };

  return (
    <div
      style={{
        position: "absolute",
        left: L.W / 2 - width / 2,
        top: (L.portrait ? 52 : 24) * L.k,
        width,
        height: m.height,
        borderRadius: m.height / 2,
        background: C.menu,
        border: `${L.k}px solid ${C.line}`,
        boxShadow: `0 ${8 * L.k}px ${22 * L.k}px ${-10 * L.k}px rgba(0,0,0,0.7)`,
        overflow: "hidden",
        opacity: enter * (1 - exit),
        transform: `translateY(${(1 - enter) * -36 * L.u - exit * 24 * L.u}px) scale(${mix(0.86, 1, enter) - exit * 0.1})`,
      }}
    >
      {swap < 1 ? (
        <div style={{ ...row, opacity: 1 - swap, transform: `translateY(${-swap * 16 * L.u}px)` }}>
          <svg width={m.icon} height={m.icon} viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3.5" y="6.5" width="17" height="11" rx="1.5" strokeDasharray="3 2.4" />
          </svg>
          <span>{DRAW}</span>
        </div>
      ) : null}
      {swap > 0 ? (
        <div style={{ ...row, opacity: swap, transform: `translateY(${(1 - swap) * 16 * L.u}px)` }}>
          <span
            style={{
              width: kbdWidth,
              textAlign: "center",
              font: m.kbd,
              lineHeight: 1.5,
              boxSizing: "border-box",
              border: `${L.k}px solid ${C.lineControl}`,
              borderRadius: 0.3 * m.em,
              background: `rgba(232,238,247,${0.3 * pressed})`,
              transform: `translateY(${pressed * 1.5 * L.k}px) scale(${1 - 0.06 * pressed})`,
            }}
          >
            Enter
          </span>
          <span>{CONFIRM}</span>
        </div>
      ) : null}
    </div>
  );
};
