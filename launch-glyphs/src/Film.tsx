import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { tween } from "../../launch-15s/src/film/motion";
import { C } from "../../launch-15s-v2/src/film/base";
import { Capture } from "../../launch-15s-v2/src/film/Capture";
import { Hint } from "../../launch-15s-v2/src/film/Hint";
import { BrandText, Logo } from "./Brand";
import { L, cameraAt, cameraCss } from "./camera";
import { F, H, SELECTOR_SHIFT, W } from "./clock";
import { Island } from "./Island";
import { Swarm, Texts } from "./Stage";
import { Backdrop, Claims, Laptop, PlateSurface } from "./Ui";

const world: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0" };

export const LaunchGlyphs: React.FC = () => {
  const f = useCurrentFrame();
  const cam = cameraAt(f);
  const transform = cameraCss(cam);
  // The app's own chrome leaves when the camera pulls back from the screen.
  const overlay = 1 - tween(f, [F.pullback, F.pullback + 12], [0, 1]);
  const screen = tween(f, [F.settle, F.settle + 30], [0, 1]) * (1 - tween(f, [F.logo - 30, F.logo - 4], [0, 1]));

  const hits = [...F.slam, F.question, F.land, ...F.relay, F.pullback];
  const flash =
    hits.reduce((acc, at) => acc + (f >= at ? 0.085 * Math.exp(-(f - at) / 3) : 0), 0) +
    (f >= F.logo ? 0.13 * Math.exp(-(f - F.logo) / 5) : 0);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ ...world, transform }}>
        <div style={{ opacity: screen }}>
          <Backdrop f={f} />
        </div>
        <div style={{ opacity: overlay }}>
          <Capture f={Math.min(f - SELECTOR_SHIFT, 200)} L={L} lit={0} />
          <PlateSurface f={f} />
        </div>
        <Laptop f={f} />
      </div>
      <Texts f={f} cam={cam} fade={f < F.pullback ? 1 : overlay} />
      <div style={{ ...world, transform }}>
        <Island f={f} L={L} />
        <Hint f={f - SELECTOR_SHIFT} L={L} />
      </div>
      <Swarm f={f} cam={cam} />
      <Claims f={f} />
      {f >= F.logo - 2 ? (
        <AbsoluteFill style={{ opacity: tween(f, [F.logo - 2, F.logo], [0, 1]) }}>
          <Logo f={f} L={L} />
          <BrandText f={f} L={L} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile(`scenes/grain-${f % 6}.png`)})`,
          backgroundSize: "512px 512px",
          mixBlendMode: "overlay",
          opacity: 0.08,
        }}
      />
      {flash > 0.002 ? <AbsoluteFill style={{ background: "#ffffff", opacity: Math.min(0.5, flash) }} /> : null}
      <Audio src={staticFile("audio/soundtrack.wav")} />
    </AbsoluteFill>
  );
};
