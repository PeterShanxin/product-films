import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT_DISPLAY, fontFor } from "../../launch-15s/src/film/theme";

// Covers for the feeds, not film frames: a frame of the finished film
// (public/cover, cut from the MP4s) under two or three huge words.
// Three ideas, each in 16:9 (Bilibili, YouTube) and 3:4 (Xiaohongshu).
type Idea = "question" | "translate" | "burst";
export type CoverProps = {
  idea: Idea;
  zh: boolean;
  tall: boolean;
};

const YELLOW = "#ffd84a";
const LILAC = "#d2c8f5";
const FRAME: Record<Idea, number> = { question: 450, translate: 348, burst: 972 };

const COPY = {
  zh: {
    question: { kicker: "看剧、看番、看直播", head: ["字幕", "看不懂？"], tag: "AI 翻译 · 免费" },
    translate: { kicker: "框住屏幕上的字幕", head: ["外语字幕", "自动变中文"], tag: "免费开源" },
    burst: { kicker: "Meowcal Sub · 妙影", head: ["屏上，", "随心所译"], tag: "支持 30+ 种语言" },
  },
  en: {
    question: { kicker: "Movies, anime, live streams", head: ["Can’t read", "the subtitles?"], tag: "AI translation · Free" },
    translate: { kicker: "Draw a box around the subtitles", head: ["Any subtitle,", "in your language"], tag: "Free & open source" },
    burst: { kicker: "Meowcal Sub", head: ["On your screen.", "In your language."], tag: "30+ languages" },
  },
} as const;

const Lockup: React.FC<{ zh: boolean; size: number }> = ({ zh, size }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.26 }}>
    <Img src={staticFile("cover/logo.svg")} style={{ width: size, height: size, filter: "drop-shadow(0 8px 24px rgba(0,0,0,.6))" }} />
    <span style={{ fontSize: size * 0.62, fontWeight: 600, letterSpacing: -size * 0.016, color: "#f6f5fa", whiteSpace: "nowrap", textShadow: "0 4px 24px rgba(0,0,0,.8)" }}>
      {zh ? "Meowcal Sub · 妙影" : "Meowcal Sub"}
    </span>
  </div>
);

const Tag: React.FC<{ text: string; size: number; tilt: number }> = ({ text, size, tilt }) => (
  <div style={{ display: "inline-block", rotate: `${tilt}deg`, background: YELLOW, color: "#17130a", fontSize: size, fontWeight: 800, padding: `${size * 0.16}px ${size * 0.46}px`, borderRadius: size * 0.28, boxShadow: "0 14px 34px rgba(0,0,0,.6)", whiteSpace: "nowrap" }}>
    {text}
  </div>
);

export const Cover: React.FC<CoverProps> = ({ idea, zh, tall }) => {
  const copy = COPY[zh ? "zh" : "en"][idea];
  const src = staticFile(`cover/${zh ? "zh" : "en"}-${FRAME[idea]}.jpg`);
  const font = fontFor(zh ? "zh-CN" : "en-US", FONT_DISPLAY);
  const burst = idea === "burst";
  const headStyle = (size: number): React.CSSProperties => ({
    fontSize: size,
    fontWeight: 800,
    lineHeight: 1.12,
    letterSpacing: zh ? -size * 0.02 : -size * 0.035,
    color: "#fffdf7",
    textShadow: `${size * 0.045}px ${size * 0.045}px 0 #6f5fb0, 0 0 60px rgba(0,0,0,.75)`,
    whiteSpace: "nowrap",
  });

  if (tall) {
    // 1080 × 1440: words on top, the film in a window, the name below.
    const zoom = burst ? 0.5625 : idea === "translate" ? 0.76 : 0.9;
    const cy = burst ? 540 : idea === "translate" ? 500 : 575;
    return (
      <AbsoluteFill style={{ background: "#07090f", fontFamily: font, overflow: "hidden" }}>
        <Img src={src} style={{ position: "absolute", left: -740, top: 0, width: 2560, height: 1440, filter: "blur(40px) brightness(.5) saturate(1.5)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(7,9,15,.6) 0%, rgba(7,9,15,.15) 45%, rgba(7,9,15,.75) 100%)" }} />
        <div style={{ position: "absolute", left: 64, top: 70, fontSize: 52, fontWeight: 700, color: LILAC, textShadow: "0 4px 20px #000" }}>{copy.kicker}</div>
        <div style={{ position: "absolute", left: 58, top: 150, ...headStyle(zh ? (idea === "translate" ? 176 : 190) : 128) }}>
          {copy.head[0]}
          <br />
          {copy.head[1]}
        </div>
        <div style={{ position: "absolute", left: 0, top: 690, width: 1080, height: 608, overflow: "hidden", background: "#000", boxShadow: "0 30px 80px rgba(0,0,0,.7)" }}>
          <Img src={src} style={{ position: "absolute", left: 540 - 960 * zoom, top: 304 - cy * zoom, width: 1920 * zoom, height: 1080 * zoom }} />
        </div>
        <div style={{ position: "absolute", right: 44, top: 640 }}>
          <Tag text={copy.tag} size={60} tilt={5} />
        </div>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 1318, display: "flex", justifyContent: "center" }}>
          <Lockup zh={zh} size={104} />
        </div>
      </AbsoluteFill>
    );
  }

  // 1920 × 1080: the frame fills the cover; the words sit in its dark top.
  return (
    <AbsoluteFill style={{ background: "#07090f", fontFamily: font, overflow: "hidden" }}>
      <Img src={src} style={{ position: "absolute", left: 0, top: burst ? 70 : idea === "translate" ? 90 : 50, width: 1920, height: 1080, filter: burst ? "brightness(.9)" : "saturate(1.25)" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: burst
            ? "linear-gradient(180deg, rgba(7,9,15,.9) 0%, rgba(7,9,15,.35) 30%, rgba(7,9,15,0) 45%, rgba(7,9,15,0) 75%, rgba(7,9,15,.7) 100%)"
            : "linear-gradient(180deg, rgba(7,9,15,.86) 0%, rgba(7,9,15,.5) 30%, rgba(7,9,15,0) 42%, rgba(7,9,15,0) 66%, rgba(7,9,15,.8) 100%)",
        }}
      />
      {burst ? (
        <>
          <div style={{ position: "absolute", left: 0, width: 1920, top: 44, textAlign: "center", ...headStyle(zh ? 176 : 112) }}>
            {copy.head[0]}
            {zh ? "" : " "}
            <span style={{ color: LILAC }}>{copy.head[1]}</span>
          </div>
          <div style={{ position: "absolute", left: 0, width: 1920, top: 268, textAlign: "center", fontSize: 60, fontWeight: 600, color: "#f6f5fa", textShadow: "0 4px 20px #000" }}>{copy.kicker}</div>
          <div style={{ position: "absolute", left: 0, width: 1920, top: 900, display: "flex", justifyContent: "center" }}>
            <Tag text={copy.tag} size={76} tilt={-3} />
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, width: 1920, top: 44, textAlign: "center", ...headStyle(zh ? 176 : idea === "translate" ? 128 : 150) }}>{copy.head.join(zh ? "" : " ")}</div>
          <div style={{ position: "absolute", left: 100, top: 892 }}>
            <Lockup zh={zh} size={118} />
          </div>
          <div style={{ position: "absolute", right: 100, top: 902 }}>
            <Tag text={copy.tag} size={70} tilt={-4} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

export const COVERS: readonly { id: string; props: CoverProps; width: number; height: number }[] = (["question", "translate", "burst"] as const).flatMap((idea, i) => [
  { id: `Cover${i + 1}-bilibili-${idea}`, props: { idea, zh: true, tall: false }, width: 1920, height: 1080 },
  { id: `Cover${i + 1}-xiaohongshu-${idea}`, props: { idea, zh: true, tall: true }, width: 1080, height: 1440 },
  { id: `Cover${i + 1}-youtube-${idea}`, props: { idea, zh: false, tall: false }, width: 1920, height: 1080 },
]);
