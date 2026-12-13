import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, CJK, FontGate } from "./theme";
import prs from "./prs.json";

// Two landscape covers for a thumbnail test: one calm (the numbers), one loud (the K-drama).
// Same series look as episode 1's covers: heavy white and yellow type, one tilted yellow sticker.
const heavy: React.CSSProperties = { fontFamily: CJK, fontWeight: 900, lineHeight: 1.08, letterSpacing: "0.01em" };
const edge = (px: number, color = "#05060a") => `${px}px ${px}px 0 ${color}, -${px}px ${px}px 0 ${color}, ${px}px -${px}px 0 ${color}, -${px}px -${px}px 0 ${color}, 0 ${px * 2}px ${px * 5}px rgba(0,0,0,0.7)`;

const Sticker: React.FC<{ children: React.ReactNode; size: number; rot?: number; style?: React.CSSProperties }> = ({ children, size, rot = -4, style }) => (
  <div style={{ ...heavy, display: "inline-block", padding: `${size * 0.1}px ${size * 0.42}px`, borderRadius: size * 0.2, background: C.yellow, color: "#1a1400", fontSize: size, transform: `rotate(${rot}deg)`, boxShadow: "0 14px 0 rgba(0,0,0,0.55), 0 30px 60px rgba(0,0,0,0.5)", whiteSpace: "nowrap", ...style }}>{children}</div>
);

const Num: React.FC<{ children: React.ReactNode; size: number; color: string }> = ({ children, size, color }) => (
  <div style={{ fontFamily: '"Inter", sans-serif', fontWeight: 900, fontSize: size, lineHeight: 0.9, color, letterSpacing: "-0.03em" }}>{children}</div>
);

export const CoverCalm: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <FontGate>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, #1a1d2e 0%, #07090f 70%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center" }}>
        <div style={{ ...heavy, fontSize: 132, color: C.text1 }}>挑战全网最忙开发者</div>
      </div>
      <div style={{ position: "absolute", left: 1400, top: 214 }}><Sticker size={88}>续集</Sticker></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 372, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 34 }}>
        <div style={{ ...heavy, fontSize: 108, color: C.text2 }}>8 天</div>
        <Num size={340} color={C.text1}>{prs.merged}</Num>
        <div style={{ ...heavy, fontSize: 108, color: C.text1 }}>个 PR</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 716, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 34 }}>
        <div style={{ ...heavy, fontSize: 108, color: C.text2 }}>最忙一天</div>
        <Num size={300} color={C.yellow}>{prs.saturday.length}</Num>
        <div style={{ ...heavy, fontSize: 108, color: C.yellow }}>个</div>
      </div>
    </FontGate>
  </AbsoluteFill>
);

export const CoverLoud: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <FontGate>
      <Img src={staticFile("art/drama/woman.png")} style={{ position: "absolute", left: -230, top: -150, width: 2500, height: 1406, objectFit: "cover", filter: "saturate(1.25) contrast(1.12)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.72) 78%), linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 46%)" }} />
      <div style={{ position: "absolute", left: 70, right: 70, bottom: 70, ...heavy, fontSize: 172, color: C.yellow, textShadow: edge(7), transform: "rotate(-3deg)", transformOrigin: "0% 100%", whiteSpace: "nowrap" }}>那可是我的炸鸡啊！！</div>
      <div style={{ position: "absolute", right: 70, top: 64, textAlign: "right" }}>
        <div style={{ ...heavy, fontSize: 112, color: C.text1, textShadow: edge(5) }}>挑战<br />全网最忙开发者</div>
        <div style={{ marginTop: 28 }}><Sticker size={96} rot={4}>续集</Sticker></div>
        <div style={{ ...heavy, marginTop: 64, fontSize: 84, color: C.text1, textShadow: edge(4) }}>8 天 <span style={{ color: C.yellow }}>{prs.merged}</span> 个 PR</div>
        <div style={{ ...heavy, marginTop: 10, fontSize: 84, color: C.text1, textShadow: edge(4) }}>最忙一天 <span style={{ color: C.yellow }}>{prs.saturday.length}</span> 个</div>
      </div>
    </FontGate>
  </AbsoluteFill>
);
