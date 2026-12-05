import React from "react";
import { AbsoluteFill, Loop, OffthreadVideo, staticFile } from "remotion";
import type { Timeline } from "./clock";
import { OverlayLayer, REGION, SCREEN, screenScenes } from "./Screen";
import { fade, FPS } from "./theme";

// Something always moving behind the story, the way short videos run gameplay
// under the talk: Sintel playing with Meowcal's overlay on it, darkened so the
// foreground still reads. It steps aside while the film shows the screen itself.
const DARK = 0.72;
const VIDEO_H = 1920 * 0.62; // cover the middle of the frame without blowing the footage up too far
const VIDEO_W = VIDEO_H * (1920 / 818);
const VIDEO_TOP = 1920 * 0.19;

export const Backdrop: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const away = Math.max(...screenScenes(tl).map(([a, b]) => fade(t, a - 0.35, a) * (1 - fade(t, b, b + 0.4))));
  // It also clears for the brand, so the end card stands alone.
  const on = (1 - away) * (1 - fade(t, tl.cues.brand - 0.2, tl.cues.brand + 0.6));
  const loopT = t % SCREEN.CLIP_LENGTH;
  // The overlay (Sintel's line and the translated plate) below the captions, small enough to fit the width.
  const scale = 1.35;
  const left = 540 - (SCREEN.SW * scale) / 2;
  const top = 1450 - REGION.y * scale; // the capture region's top at film y 1450
  return (
    <AbsoluteFill style={{ opacity: on, overflow: "hidden" }}>
      {/* Mounted from frame 0 so the player never stalls on it. */}
      <div style={{ position: "absolute", left: 540 - VIDEO_W / 2, top: VIDEO_TOP, width: VIDEO_W, height: VIDEO_H, filter: "blur(2px) saturate(0.85)" }}>
        <Loop durationInFrames={Math.round(SCREEN.CLIP_LENGTH * FPS)}>
          <OffthreadVideo src={staticFile("footage/sintel-tent.mp4")} muted style={{ width: VIDEO_W, height: VIDEO_H }} />
        </Loop>
      </div>
      <div style={{ position: "absolute", inset: 0, filter: "blur(1px)" }}>
        <OverlayLayer sintel={SCREEN.CLIP_START + loopT} scale={scale} left={left} top={top} />
      </div>
      <AbsoluteFill style={{ background: `rgba(7, 9, 15, ${DARK})` }} />
      {/* Fade the footage's edges into the background. */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #07090f 0%, rgba(7,9,15,0) 22%, rgba(7,9,15,0) 78%, #07090f 100%)" }} />
    </AbsoluteFill>
  );
};
