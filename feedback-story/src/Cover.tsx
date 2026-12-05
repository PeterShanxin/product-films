import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import adoption from "../data/adoption.json";
import prs from "../data/prs.json";
import { Cat } from "./Cat";
import type { Line } from "./clock";
import { StarButton } from "./Hook";
import { AppIcon, MergeIcon, Star } from "./Marks";
import { Gear } from "./Screen";
import { C, CJK, FontGate, MONO, SANS, UI } from "./theme";

// Covers. 3:4 for Xiaohongshu and Bilibili's vertical slot, 16:9 for the Bilibili
// feed. They are read at feed size (about a sixth of the screen width), so each
// says one thing in a few huge characters. Numbers are the 2026-12-04 snapshot.

const stroke = (px: number, color = "#05060a"): React.CSSProperties => ({
  WebkitTextStroke: `${px}px ${color}`, paintOrder: "stroke fill",
});

const Foot: React.FC<{ light?: boolean }> = ({ light }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
    <AppIcon size={72} tile={1} />
    <span style={{ fontFamily: CJK, fontWeight: 800, fontSize: 44, color: light ? "#111" : C.ivory }}>妙影</span>
  </div>
);

const Frame: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.bg }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    <FontGate>{children}</FontGate>
  </AbsoluteFill>
);

const Sticker: React.FC<{ text: string; x: number; y: number; rotate: number; size: number; bg?: string }> = ({ text, x, y, rotate, size, bg = C.yellow }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, padding: "12px 30px", background: bg, color: "#111", borderRadius: 18,
      border: "7px solid #05060a", boxShadow: "10px 10px 0 #05060a", fontFamily: CJK, fontWeight: 900, fontSize: size,
      transform: `rotate(${rotate}deg)`, whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

/** 1 · Number contrast: 881 downloads against 4 stars. */
const CoverContrast: React.FC = () => (
  <Frame>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(800px 700px at 540px 520px, rgba(182,167,223,0.22), transparent 70%)" }} />
    <div style={{ position: "absolute", top: 120, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 800, fontSize: 64, color: C.text2 }}>
      我的软件被下载了
    </div>
    <div style={{ position: "absolute", top: 190, width: 1080, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10 }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 330, lineHeight: 1, color: C.ivory, letterSpacing: -12, ...stroke(10) }}>
        {adoption.githubInstallerDownloads.total}
      </span>
      <span style={{ fontFamily: CJK, fontWeight: 900, fontSize: 110, color: C.ivory }}>次</span>
    </div>
    <div style={{ position: "absolute", top: 600, left: 140, right: 140, height: 6, background: "rgba(255,255,255,0.15)", borderRadius: 3 }} />
    <div style={{ position: "absolute", top: 650, width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <span style={{ fontFamily: CJK, fontWeight: 800, fontSize: 64, color: C.text2 }}>GitHub Star</span>
      <Star size={92} filled color={C.star} stroke={0.8} />
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, lineHeight: 1, color: C.star, ...stroke(8) }}>4</span>
    </div>
    <div style={{ position: "absolute", top: 900, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 900, fontSize: 132, lineHeight: 1.12, color: C.yellow, ...stroke(12), textShadow: "0 10px 0 #05060a" }}>
      但真的
      <br />
      有人在用！
    </div>
    <Foot />
  </Frame>
);

/** 2 · Self-roast: the GitHub star button with the developer's own star circled. */
const CoverSelfStar: React.FC = () => (
  <Frame bg={C.gh}>
    <div style={{ position: "absolute", top: 90, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 900, fontSize: 150, lineHeight: 1.05, color: C.ivory, ...stroke(12), textShadow: "0 10px 0 #000" }}>
      4 颗 Star
    </div>
    <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 800, fontSize: 64, color: C.ghMuted }}>
      其中一颗……
    </div>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ position: "absolute", left: 120 + i * 220, top: 470, width: 180, height: 180 }}>
        <Star size={180} filled color={C.star} stroke={0.8} />
      </div>
    ))}
    {/* Marker circle and arrow, hand-drawn style. */}
    <svg width="1080" height="1440" style={{ position: "absolute", inset: 0 }}>
      <path d="M 105 560 C 95 455, 300 430, 318 545 C 330 650, 150 690, 112 600 C 100 570, 120 520, 150 505" fill="none" stroke="#ff3b4e" strokeWidth="14" strokeLinecap="round" />
      <path d="M 300 980 C 260 880, 230 790, 215 700" fill="none" stroke="#ff3b4e" strokeWidth="14" strokeLinecap="round" />
      <path d="M 180 735 L 213 690 L 250 732" fill="none" stroke="#ff3b4e" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <Sticker text="是我自己点的" x={250} y={960} rotate={-5} size={104} />
    <Foot />
  </Frame>
);

/** 3 · Challenge poster over the real PR feed. */
const CoverChallenge: React.FC = () => (
  <Frame bg="#05060a">
    <div style={{ position: "absolute", inset: 0, opacity: 0.32, filter: "blur(2px)" }}>
      {prs.slice(4, 18).map((pr, i) => (
        <div key={pr.number} style={{ position: "absolute", left: 40, right: 40, top: 30 + i * 100, height: 84, borderRadius: 16, background: C.gh, border: `2px solid ${C.ghLine}`, display: "flex", alignItems: "center", gap: 18, padding: "0 24px" }}>
          <MergeIcon size={38} />
          <span style={{ fontFamily: MONO, fontSize: 28, color: C.ghText, whiteSpace: "nowrap", overflow: "hidden" }}>{pr.title}</span>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,6,10,0.2), rgba(5,6,10,0.75) 55%, rgba(5,6,10,0.92))" }} />
    <div style={{ position: "absolute", top: 150, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 900, lineHeight: 1.08, ...stroke(12), textShadow: "0 12px 0 #000" }}>
      <div style={{ fontSize: 170, color: C.ivory }}>挑战</div>
      <div style={{ fontSize: 150, color: C.yellow }}>全网最忙的</div>
      <div style={{ fontSize: 150, color: C.ivory }}>独立开发者</div>
    </div>
    <Sticker text="3 天 2 个版本" x={300} y={790} rotate={-6} size={84} />
    {["v0.13.0", "v0.14.0"].map((v, i) => (
      <div
        key={v}
        style={{
          position: "absolute", left: i === 0 ? 110 : 560, top: 1010 + i * 30, padding: "14px 34px", borderRadius: 999, background: C.gh,
          border: `4px solid ${C.ghLine}`, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: C.ghText, transform: `rotate(${i ? 5 : -4}deg)`,
          display: "flex", alignItems: "center", gap: 16,
        }}
      >
        {v}
        <span style={{ fontSize: 30, color: "#3fb950", border: "3px solid #238636", borderRadius: 999, padding: "2px 14px" }}>Latest</span>
      </div>
    ))}
    <Foot />
  </Frame>
);

/** 4 · Product surprise: one piece of feedback, and the island it led to. */
const CoverIsland: React.FC = () => (
  <Frame bg="#000">
    <Img src={staticFile("cover/sintel-still.jpg")} style={{ position: "absolute", left: -380, top: 300, width: 1840, height: 784, objectFit: "cover", filter: "brightness(0.55) saturate(1.1)" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 65%, #000 88%)" }} />
    <div style={{ position: "absolute", top: 70, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 900, fontSize: 118, lineHeight: 1.1, color: C.ivory, ...stroke(10), textShadow: "0 10px 0 #000" }}>
      外语字幕
    </div>
    <div style={{ position: "absolute", top: 215, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 900, fontSize: 118, lineHeight: 1.1, color: C.yellow, ...stroke(10), textShadow: "0 10px 0 #000" }}>
      自动变中文
    </div>
    <div style={{ position: "absolute", top: 735, width: 1080, textAlign: "center", fontFamily: '"Segoe UI", Arial, sans-serif', fontWeight: 600, fontSize: 50, color: "#fff", textShadow: "0 0 6px #000, 0 3px 6px #000" }}>
      A dangerous quest for a lone hunter.
    </div>
    {/* The translation island (controls face) at 3.4×, over the plate. */}
    <div
      style={{
        position: "absolute", left: 90, top: 560, height: 42 * 3.4, borderRadius: 999, background: C.ink, display: "flex", alignItems: "center",
        padding: `0 ${7 * 3.4}px`, gap: 3 * 3.4, fontFamily: UI, fontSize: 13 * 3.4, color: C.text1, boxShadow: `0 0 0 4px rgba(255,255,255,0.14), 0 30px 80px rgba(0,0,0,0.8)`,
      }}
    >
      <span style={{ padding: `0 ${10 * 3.4}px` }}>英语（美国） → 简体中文</span>
      <span style={{ color: C.text3, padding: `0 ${6 * 3.4}px` }}>0.8 秒</span>
      <Gear size={16 * 3.4} />
    </div>
    <div
      style={{
        position: "absolute", left: 90, right: 90, top: 820, padding: "18px 30px 22px", borderRadius: 26, background: C.plate,
        textAlign: "center", fontFamily: UI, fontWeight: 500, fontSize: 76, color: "#fff",
      }}
    >
      一名孤独猎手的危险任务
    </div>
    <Sticker text="翻译岛" x={640} y={1010} rotate={6} size={96} />
    <Foot />
  </Frame>
);

// The deadpan cat, still: eyes half shut, mouth closed.
const STILL: Line = { id: "cover", role: "B", start: -10, end: 100, captions: [] } as unknown as Line;

/** 5 · The cat's punchline: after all that, still four. */
const CoverCat: React.FC = () => (
  <Frame>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(760px 640px at 540px 1000px, rgba(182,167,223,0.24), transparent 70%)" }} />
    <div style={{ position: "absolute", top: 110, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 800, fontSize: 64, color: C.text2 }}>
      3 天 · 2 个版本 · 31 个 PR
    </div>
    <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: CJK, fontWeight: 900, fontSize: 120, color: C.ivory, ...stroke(10), textShadow: "0 10px 0 #05060a" }}>
      Star 数量：
    </div>
    <div style={{ position: "absolute", top: 380, width: 1080, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 20 }}>
      <span style={{ fontFamily: CJK, fontWeight: 900, fontSize: 150, color: C.yellow, ...stroke(12), textShadow: "0 12px 0 #05060a" }}>仍然是</span>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, lineHeight: 1, color: C.star, ...stroke(12), textShadow: "0 12px 0 #05060a" }}>4</span>
    </div>
    <div style={{ position: "absolute", left: 540 - 260, top: 760, width: 520, height: 520 }}>
      <Cat t={0} line={STILL} size={520} />
    </div>
    <Foot />
  </Frame>
);

/** 16:9 · 6 · The self-star meme, for the Bilibili feed. */
const BiliSelfStar: React.FC = () => (
  <Frame bg={C.gh}>
    <div style={{ position: "absolute", top: 70, width: 1920, textAlign: "center", fontFamily: CJK, fontWeight: 900, fontSize: 170, lineHeight: 1.05, color: C.ivory, ...stroke(12), textShadow: "0 10px 0 #000" }}>
      我的软件只有 4 颗 Star
    </div>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ position: "absolute", left: 470 + i * 260, top: 380, width: 200, height: 200 }}>
        <Star size={200} filled color={C.star} stroke={0.8} />
      </div>
    ))}
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
      <path d="M 452 480 C 440 360, 680 335, 694 470 C 706 590, 500 625, 462 525 C 452 495, 470 450, 500 432" fill="none" stroke="#ff3b4e" strokeWidth="16" strokeLinecap="round" />
      <path d="M 860 760 C 760 720, 680 680, 640 615" fill="none" stroke="#ff3b4e" strokeWidth="16" strokeLinecap="round" />
      <path d="M 612 660 L 638 608 L 690 630" fill="none" stroke="#ff3b4e" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <Sticker text="其中一颗是我自己点的" x={820} y={700} rotate={-4} size={92} />
    <div style={{ position: "absolute", right: 60, bottom: 40, display: "flex", alignItems: "center", gap: 16 }}>
      <AppIcon size={80} tile={1} />
      <span style={{ fontFamily: CJK, fontWeight: 800, fontSize: 48, color: C.ivory }}>妙影</span>
    </div>
  </Frame>
);

/** 16:9 · 7 · The tally against the star button, with the cat. */
const BiliTally: React.FC = () => (
  <Frame bg="#05060a">
    <div style={{ position: "absolute", inset: 0, opacity: 0.22, filter: "blur(2px)" }}>
      {prs.slice(4, 16).map((pr, i) => (
        <div key={pr.number} style={{ position: "absolute", left: 40, right: 40, top: 20 + i * 90, height: 74, borderRadius: 16, background: C.gh, border: `2px solid ${C.ghLine}`, display: "flex", alignItems: "center", gap: 18, padding: "0 24px" }}>
          <MergeIcon size={36} />
          <span style={{ fontFamily: MONO, fontSize: 28, color: C.ghText, whiteSpace: "nowrap", overflow: "hidden" }}>{pr.title}</span>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(5,6,10,0.92) 0%, rgba(5,6,10,0.7) 55%, rgba(5,6,10,0.85) 100%)" }} />
    {[["3", "天", C.ivory], ["2", "个版本", C.ivory], ["31", "个 PR", C.yellow]].map(([n, u, color], i) => (
      <div key={n} style={{ position: "absolute", left: 110, top: 90 + i * 300, display: "flex", alignItems: "baseline", gap: 24 }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 250, lineHeight: 1, color, ...stroke(12), textShadow: "0 12px 0 #000" }}>{n}</span>
        <span style={{ fontFamily: CJK, fontWeight: 900, fontSize: 110, color: C.text1, ...stroke(8) }}>{u}</span>
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "1400px 230px", transform: "scale(2.6)" }}>
      <StarButton x={1400} y={194} count="4" lit={1} />
    </div>
    <div style={{ position: "absolute", left: 1400 - 210, top: 430, width: 420, height: 420 }}>
      <Cat t={0} line={STILL} size={420} />
    </div>
    <Sticker text="仍然是四。" x={1290} y={800} rotate={5} size={84} />
  </Frame>
);

export const Covers: { id: string; component: React.FC; width?: number; height?: number }[] = [
  { id: "Cover1Contrast", component: CoverContrast },
  { id: "Cover2SelfStar", component: CoverSelfStar },
  { id: "Cover3Challenge", component: CoverChallenge },
  { id: "Cover4Island", component: CoverIsland },
  { id: "Cover5Cat", component: CoverCat },
  { id: "Cover6BiliSelfStar", component: BiliSelfStar, width: 1920, height: 1080 },
  { id: "Cover7BiliTally", component: BiliTally, width: 1920, height: 1080 },
];
